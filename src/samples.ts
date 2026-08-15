export const SAMPLE_ECOMMERCE = `// E-Commerce Database Schema

Table users {
  id int [pk, increment]
  full_name varchar [not null]
  email varchar [unique, not null]
  gender varchar
  created_at timestamp [default: \`now()\`]
  country_code int
}

Table countries {
  code int [pk]
  name varchar
  continent_name varchar
}

Table orders {
  id int [pk]
  user_id int [not null]
  status varchar
  created_at varchar
}

Table order_items {
  order_id int
  product_id int
  quantity int [default: 1]
}

Table products {
  id int [pk]
  name varchar
  merchant_id int
  price decimal
  status varchar
  created_at datetime
}

Table merchants {
  id int [pk]
  merchant_name varchar
  country_code int
}

Ref: users.country_code > countries.code
Ref: users.id < orders.user_id
Ref: order_items.order_id > orders.id
Ref: order_items.product_id > products.id
Ref: products.merchant_id > merchants.id
Ref: merchants.country_code > countries.code
`;

export const SAMPLE_SOCIAL = `// Social Network Database Schema

Table users {
  id int [pk]
  username varchar [unique, not null]
  bio text
  avatar_url varchar
  created_at timestamp
}

Table posts {
  id int [pk]
  author_id int [not null]
  content text [not null]
  likes_count int [default: 0]
  created_at timestamp
}

Table comments {
  id int [pk]
  post_id int [not null]
  author_id int [not null]
  body text
  created_at timestamp
}

Table follows {
  follower_id int
  following_id int
  created_at timestamp
}

Ref: posts.author_id > users.id
Ref: comments.post_id > posts.id
Ref: comments.author_id > users.id
Ref: follows.follower_id > users.id
Ref: follows.following_id > users.id
`;

export const SAMPLE_SAAS = `// SaaS Subscription Database Schema

Table organizations {
  id int [pk]
  name varchar [not null]
  slug varchar [unique]
  created_at timestamp
}

Table members {
  id int [pk]
  org_id int [not null]
  email varchar [not null]
  role varchar [default: 'member']
}

Table subscriptions {
  id int [pk]
  org_id int [not null]
  plan_id int [not null]
  status varchar
  current_period_end timestamp
}

Table plans {
  id int [pk]
  name varchar
  price_cents int
  interval varchar
}

Ref: members.org_id > organizations.id
Ref: subscriptions.org_id > organizations.id
Ref: subscriptions.plan_id > plans.id
`;
