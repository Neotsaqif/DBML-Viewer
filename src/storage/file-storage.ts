export class FileStorage {
  public static saveToFile(content: string, filename: string = 'schema.dbml', mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  public static async openFile(): Promise<{ filename: string; content: string } | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.dbml,.txt';

      input.onchange = (e: any) => {
        const file = e.target.files?.[0];
        if (!file) {
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            filename: file.name,
            content: event.target?.result as string || ''
          });
        };
        reader.readAsText(file);
      };

      input.click();
    });
  }

  public static exportSvgAsImage(svgElement: SVGSVGElement, filename: string = 'erd-diagram.png'): void {
    const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
    
    // Calculate bounding box or set default size
    const width = svgElement.clientWidth || 1920;
    const height = svgElement.clientHeight || 1080;

    svgClone.setAttribute('width', `${width}`);
    svgClone.setAttribute('height', `${height}`);

    const svgData = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URLObject = window.URL || window.webkitURL || window;
    const blobURL = URLObject.createObjectURL(svgBlob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * 2; // High DPI 2x
      canvas.height = height * 2;
      const context = canvas.getContext('2d');

      if (context) {
        context.scale(2, 2);
        context.fillStyle = '#0F1017'; // Dark background
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0);

        const png = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = png;
        downloadLink.download = filename;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
      URLObject.revokeObjectURL(blobURL);
    };

    image.src = blobURL;
  }
}
