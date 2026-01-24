import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/*
 * Data Model for Photography Portfolio
 */
const schema = a.schema({
  SiteConfig: a.model({
    heroTitle: a.string(),
    heroSubtitle: a.string(),
    heroImageKey: a.string(),
    aboutTitle: a.string(),
    aboutText: a.string(),
    contactEmail: a.string(),
    contactPhone: a.string(),
    contactAddress: a.string(),
    featuredAlbumIds: a.string().array(),
  })
  .authorization((allow) => [
    allow.publicApiKey(),
    allow.owner(),
  ]),

  PortfolioSection: a.model({
    title: a.string().required(),
    description: a.string(),
    imageKey: a.string(),
    link: a.string(),
    order: a.integer(),
  })
  .authorization((allow) => [
    allow.publicApiKey(),
    allow.owner(),
  ]),

  Album: a.model({
    title: a.string().required(),
    description: a.string(),
    coverUrl: a.string(),
    password: a.string(), // Optional password for client access
    isPublic: a.boolean().default(true), // True for portfolio, False for client galleries
    eventDate: a.date(),
    photos: a.hasMany('Photo', 'albumId'),
  })
  .authorization((allow) => [
    allow.publicApiKey(), // Anyone can read public albums (filtered in frontend)
    allow.owner(), // Admin can do everything
  ]),

  Photo: a.model({
    url: a.string().required(),
    width: a.integer(),
    height: a.integer(),
    albumId: a.id(),
    album: a.belongsTo('Album', 'albumId'),
  })
  .authorization((allow) => [
    allow.publicApiKey(),
    allow.owner(),
  ]),

  Booking: a.model({
    clientName: a.string().required(),
    email: a.string().required(),
    phone: a.string(),
    date: a.date(),
    sessionType: a.string(), // e.g., 'Wedding', 'Lifestyle'
    status: a.string().default('PENDING'), // PENDING, CONFIRMED, COMPLETED
    message: a.string(),
  })
  .authorization((allow) => [
    allow.publicApiKey(), // Public can create bookings
    allow.owner(), // Admin manages them
  ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});

/*== STEP 2 ===============================================================
Go to your frontend source code. From your client-side code, generate a
Data client to make CRUDL requests to your table. (THIS SNIPPET WILL ONLY
WORK IN THE FRONTEND CODE FILE.)

Using JavaScript or Next.js React Server Components, Middleware, Server 
Actions or Pages Router? Review how to generate Data clients for those use
cases: https://docs.amplify.aws/gen2/build-a-backend/data/connect-to-API/
=========================================================================*/

/*
"use client"
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";

const client = generateClient<Schema>() // use this Data client for CRUDL requests
*/

/*== STEP 3 ===============================================================
Fetch records from the database and use them in your frontend component.
(THIS SNIPPET WILL ONLY WORK IN THE FRONTEND CODE FILE.)
=========================================================================*/

/* For example, in a React component, you can use this snippet in your
  function's RETURN statement */
// const { data: todos } = await client.models.Todo.list()

// return <ul>{todos.map(todo => <li key={todo.id}>{todo.content}</li>)}</ul>
