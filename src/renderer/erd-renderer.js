export class ErdRenderer {
    svg;
    container;
    schema = { tables: [], relationships: [] };
    // Pan and Zoom states
    zoom = 1;
    panX = 0;
    panY = 0;
    // Dragging state
    isPanning = false;
    startPanX = 0;
    startPanY = 0;
    draggingTable = null;
    dragOffsetX = 0;
    dragOffsetY = 0;
    // Selected state
    selectedTableName = null;
    // Callbacks
    onStatusChange;
    constructor(container) {
        this.container = container;
        this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svg.style.width = '100%';
        this.svg.style.height = '100%';
        this.svg.style.cursor = 'grab';
        this.container.appendChild(this.svg);
        this.attachEventListeners();
    }
    setSchema(schema) {
        const tablePositions = new Map();
        this.schema.tables.forEach(t => {
            if (t.x !== undefined && t.y !== undefined) {
                tablePositions.set(t.name, { x: t.x, y: t.y });
            }
        });
        this.schema = schema;
        this.layoutTables(tablePositions);
        this.render();
    }
    setZoom(zoom) {
        this.zoom = Math.max(0.2, Math.min(3, zoom));
        this.updateTransform();
    }
    getZoom() {
        return this.zoom;
    }
    resetZoomAndPan() {
        if (this.schema.tables.length === 0) {
            this.zoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.updateTransform();
            return;
        }
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.schema.tables.forEach(t => {
            minX = Math.min(minX, t.x || 0);
            minY = Math.min(minY, t.y || 0);
            maxX = Math.max(maxX, (t.x || 0) + (t.width || 220));
            maxY = Math.max(maxY, (t.y || 0) + (t.height || 150));
        });
        const padding = 60;
        const contentWidth = maxX - minX + padding * 2;
        const contentHeight = maxY - minY + padding * 2;
        const containerWidth = this.container.clientWidth || 800;
        const containerHeight = this.container.clientHeight || 600;
        const scaleX = containerWidth / contentWidth;
        const scaleY = containerHeight / contentHeight;
        this.zoom = Math.max(0.3, Math.min(1.5, Math.min(scaleX, scaleY)));
        this.panX = (containerWidth - (maxX + minX) * this.zoom) / 2;
        this.panY = (containerHeight - (maxY + minY) * this.zoom) / 2;
        this.updateTransform();
    }
    layoutTables(existingPositions) {
        const tableWidth = 220;
        const rowHeight = 28;
        const headerHeight = 36;
        const cols = Math.ceil(Math.sqrt(this.schema.tables.length || 1));
        this.schema.tables.forEach((table, idx) => {
            table.width = tableWidth;
            table.height = headerHeight + (table.columns.length * rowHeight) + 12;
            if (existingPositions.has(table.name)) {
                const pos = existingPositions.get(table.name);
                table.x = pos.x;
                table.y = pos.y;
            }
            else {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                table.x = 80 + col * (tableWidth + 100);
                table.y = 80 + row * 280;
            }
        });
    }
    render() {
        this.svg.innerHTML = '';
        // Create defs for markers/gradients
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        // Grid pattern
        const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
        pattern.setAttribute('id', 'bg-grid');
        pattern.setAttribute('width', '40');
        pattern.setAttribute('height', '40');
        pattern.setAttribute('patternUnits', 'userSpaceOnUse');
        pattern.innerHTML = `<path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.04)" stroke-width="1"/>`;
        defs.appendChild(pattern);
        // Arrow markers
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
        marker.setAttribute('id', 'arrow');
        marker.setAttribute('viewBox', '0 0 10 10');
        marker.setAttribute('refX', '8');
        marker.setAttribute('refY', '5');
        marker.setAttribute('markerWidth', '6');
        marker.setAttribute('markerHeight', '6');
        marker.setAttribute('orient', 'auto-start-reverse');
        marker.innerHTML = `<path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-rel-line, #6C7293)"/>`;
        defs.appendChild(marker);
        const markerActive = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
        markerActive.setAttribute('id', 'arrow-active');
        markerActive.setAttribute('viewBox', '0 0 10 10');
        markerActive.setAttribute('refX', '8');
        markerActive.setAttribute('refY', '5');
        markerActive.setAttribute('markerWidth', '6');
        markerActive.setAttribute('markerHeight', '6');
        markerActive.setAttribute('orient', 'auto-start-reverse');
        markerActive.innerHTML = `<path d="M 0 0 L 10 5 L 0 10 z" fill="#6366F1"/>`;
        defs.appendChild(markerActive);
        this.svg.appendChild(defs);
        // Background rect
        const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bgRect.setAttribute('width', '100%');
        bgRect.setAttribute('height', '100%');
        bgRect.setAttribute('fill', 'url(#bg-grid)');
        this.svg.appendChild(bgRect);
        // Root Group for transform (Pan & Zoom)
        const viewportGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        viewportGroup.setAttribute('id', 'viewport');
        this.svg.appendChild(viewportGroup);
        // Render Relationships (Bottom layer)
        const relGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        relGroup.setAttribute('id', 'relationships');
        viewportGroup.appendChild(relGroup);
        this.schema.relationships.forEach(rel => {
            const line = this.createRelationshipLine(rel);
            if (line)
                relGroup.appendChild(line);
        });
        // Render Tables (Top layer)
        const tableGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        tableGroup.setAttribute('id', 'tables');
        viewportGroup.appendChild(tableGroup);
        this.schema.tables.forEach(table => {
            const g = this.createTableElement(table);
            tableGroup.appendChild(g);
        });
        this.updateTransform();
    }
    createTableElement(table) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(${table.x}, ${table.y})`);
        g.setAttribute('class', 'erd-table-group');
        g.style.cursor = 'move';
        const isSelected = this.selectedTableName === table.name;
        const isRelated = this.isTableRelatedToSelected(table.name);
        // Main Box Background
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('width', `${table.width}`);
        rect.setAttribute('height', `${table.height}`);
        rect.setAttribute('rx', '8');
        rect.setAttribute('class', `erd-table-bg ${isSelected ? 'selected' : ''} ${isRelated ? 'related' : ''}`);
        g.appendChild(rect);
        // Header Background
        const headerHeight = 36;
        const header = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        header.setAttribute('d', `M 0 8 Q 0 0 8 0 L ${table.width - 8} 0 Q ${table.width} 0 ${table.width} 8 L ${table.width} ${headerHeight} L 0 ${headerHeight} Z`);
        header.setAttribute('class', 'erd-table-header');
        if (table.headerColor) {
            header.setAttribute('fill', table.headerColor);
        }
        g.appendChild(header);
        // Table Header Text
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        title.setAttribute('x', '14');
        title.setAttribute('y', '23');
        title.setAttribute('class', 'erd-table-title');
        title.textContent = table.name;
        g.appendChild(title);
        // Render Columns
        const rowHeight = 28;
        table.columns.forEach((col, idx) => {
            const colY = headerHeight + idx * rowHeight + 20;
            // Key icon / badge
            const badge = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            badge.setAttribute('x', '12');
            badge.setAttribute('y', `${colY}`);
            badge.setAttribute('class', col.isPk ? 'erd-badge-pk' : col.isFk ? 'erd-badge-fk' : 'erd-badge-none');
            badge.textContent = col.isPk ? 'PK' : col.isFk ? 'FK' : ' ';
            g.appendChild(badge);
            // Column Name
            const nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            nameText.setAttribute('x', '36');
            nameText.setAttribute('y', `${colY}`);
            nameText.setAttribute('class', `erd-col-name ${col.isPk ? 'pk' : ''}`);
            nameText.textContent = col.name;
            g.appendChild(nameText);
            // Column Type
            const typeText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            typeText.setAttribute('x', `${table.width - 12}`);
            typeText.setAttribute('y', `${colY}`);
            typeText.setAttribute('text-anchor', 'end');
            typeText.setAttribute('class', 'erd-col-type');
            typeText.textContent = col.type;
            g.appendChild(typeText);
        });
        // Interaction Events
        g.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            this.selectedTableName = table.name;
            this.draggingTable = table;
            this.dragOffsetX = (e.clientX - this.panX) / this.zoom - (table.x || 0);
            this.dragOffsetY = (e.clientY - this.panY) / this.zoom - (table.y || 0);
            this.render();
        });
        return g;
    }
    isTableRelatedToSelected(tableName) {
        if (!this.selectedTableName)
            return false;
        if (tableName === this.selectedTableName)
            return false;
        return this.schema.relationships.some(rel => {
            const [ep1, ep2] = rel.endpoints;
            return (ep1.tableName === this.selectedTableName && ep2.tableName === tableName) ||
                (ep2.tableName === this.selectedTableName && ep1.tableName === tableName);
        });
    }
    createRelationshipLine(rel) {
        const t1 = this.schema.tables.find(t => t.name === rel.endpoints[0].tableName);
        const t2 = this.schema.tables.find(t => t.name === rel.endpoints[1].tableName);
        if (!t1 || !t2)
            return null;
        const isActive = this.selectedTableName && (t1.name === this.selectedTableName || t2.name === this.selectedTableName);
        // Calculate center points
        const c1x = (t1.x || 0) + (t1.width || 220) / 2;
        const c1y = (t1.y || 0) + (t1.height || 150) / 2;
        const c2x = (t2.x || 0) + (t2.width || 220) / 2;
        const c2y = (t2.y || 0) + (t2.height || 150) / 2;
        // Attach points on rectangle edges
        const p1 = this.getEdgePoint(t1, c2x, c2y);
        const p2 = this.getEdgePoint(t2, c1x, c1y);
        // Bezier control points for smooth curves
        const dx = Math.abs(p1.x - p2.x) / 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = `M ${p1.x} ${p1.y} C ${p1.x + (p1.x < p2.x ? dx : -dx)} ${p1.y}, ${p2.x + (p2.x < p1.x ? dx : -dx)} ${p2.y}, ${p2.x} ${p2.y}`;
        path.setAttribute('d', d);
        path.setAttribute('class', `erd-relationship-line ${isActive ? 'active' : ''}`);
        path.setAttribute('marker-end', isActive ? 'url(#arrow-active)' : 'url(#arrow)');
        return path;
    }
    getEdgePoint(t, targetX, targetY) {
        const x = t.x || 0;
        const y = t.y || 0;
        const w = t.width || 220;
        const h = t.height || 150;
        const cx = x + w / 2;
        const cy = y + h / 2;
        if (Math.abs(targetX - cx) > Math.abs(targetY - cy)) {
            return targetX > cx ? { x: x + w, y: cy } : { x, y: cy };
        }
        else {
            return targetY > cy ? { x: cx, y: y + h } : { x: cx, y };
        }
    }
    updateTransform() {
        const viewport = this.svg.querySelector('#viewport');
        if (viewport) {
            viewport.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`);
        }
    }
    attachEventListeners() {
        // Pan SVG with mouse dragging on background
        this.svg.addEventListener('mousedown', (e) => {
            if (e.target === this.svg || e.target.tagName === 'rect') {
                this.isPanning = true;
                this.startPanX = e.clientX - this.panX;
                this.startPanY = e.clientY - this.panY;
                this.svg.style.cursor = 'grabbing';
                this.selectedTableName = null;
                this.render();
            }
        });
        window.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                this.panX = e.clientX - this.startPanX;
                this.panY = e.clientY - this.startPanY;
                this.updateTransform();
            }
            else if (this.draggingTable) {
                this.draggingTable.x = (e.clientX - this.panX) / this.zoom - this.dragOffsetX;
                this.draggingTable.y = (e.clientY - this.panY) / this.zoom - this.dragOffsetY;
                this.render();
            }
        });
        window.addEventListener('mouseup', () => {
            this.isPanning = false;
            this.draggingTable = null;
            this.svg.style.cursor = 'grab';
        });
        // Zoom on wheel scroll
        this.container.addEventListener('wheel', (e) => {
            e.preventDefault();
            const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
            const mouseX = e.clientX - this.container.getBoundingClientRect().left;
            const mouseY = e.clientY - this.container.getBoundingClientRect().top;
            const newZoom = Math.max(0.2, Math.min(3, this.zoom * zoomFactor));
            this.panX = mouseX - (mouseX - this.panX) * (newZoom / this.zoom);
            this.panY = mouseY - (mouseY - this.panY) * (newZoom / this.zoom);
            this.zoom = newZoom;
            this.updateTransform();
        });
    }
    getSvgElement() {
        return this.svg;
    }
}
