import { z } from "zod/v4"

export const listenOptionsSchema = z.object({
  host: z.string(),
  port: z.number().int().positive(),
})

export const cookieOptionsSchema = z.object({
  sameSite: z.union([z.literal("none"), z.literal("lax"), z.literal("strict")]).optional(),
  path: z.string().optional(),
  secure: z.boolean(),
  domain: z.string().optional(),
})

export const cookieSigningOptionsSchema = z.object({
  secret: z.string(),
})

export const sessionOptionsSchema = z.object({
  cookie: cookieOptionsSchema.extend({
    name: z.string().optional(),
  }),
})

export const keycloakOptionsSchema = z.object({
  realm: z.string(),
  baseUrl: z.url(),
  adminBaseUrl: z.url(),
  clientId: z.string(),
  clientSecret: z.string(),
  redirectUris: z.array(z.string()),
  additionalPermittedFrontendOrigins: z.set(z.string()),
  responseTypes: z.array(z.union([z.literal("code"), z.literal("token"), z.literal("id_token"), z.literal("none")])),
})

export const mailgunOptionsSchema = z.object({
  username: z.string(),
  key: z.string(),
  domain: z.string(),
  sendAsDomain: z.string(),
  url: z.string(),
})

export const stashEligibilityConditionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("check-in"),
  }),
  z.object({
    type: z.literal("points-threshold"),
    thresholdQuantity: z.number().int().nonnegative(),
  }),
  z.object({
    type: z.literal("quest-completion"),
    questId: z.number().int().nonnegative(),
  }),
  z.object({
    type: z.literal("cv-upload"),
  }),
])

/**
 * Define "friend universities". Hackers from friend universities can be configured to invoke different behavior in the
 * DurHack API. Open for extension.
 * maxTickets - define the number of tickets hackers from the "friend" university can be assigned as long as maximum
 * tickets assigned aren't exceeded
 * */
export const friendInstitutionsSchema = z.object({
  institutions: z.array(z.string()),
  maxTickets: z.int().nonnegative()
})

export type FriendInstitutionGroup = z.infer<typeof friendInstitutionsSchema>

/**
 * maximumTicketAssignment -  maximum total number of tickets that can be assigned
 * maximumExternalTicketAssignment - maximum total number of tickets that can be assigned to hackers that don't study
 *    at Durham University and don't study at a "friend" university
 */
export const durhackOptionsSchema = z
  .object({
    ticketAssignmentActive: z.boolean(),
    maximumTicketAssignment: z.number().nonnegative(),
    maximumExternalTicketAssignment: z.number().nonnegative(),
    friendInstitutionsGroups: z.array(friendInstitutionsSchema),
    currentEventStart: z.date(),
    currentEventCheckInCloses: z.date(),
    currentEventEnd: z.date(),
    currentEventConsentsPatchCloses: z.date(),
    interopMutualTls: z.object({
      clientCertificateFile: z.string(),
      clientCertificateKeyFile: z.string(),
    }),
    stashItems: z.record(
      z.string(), // 'slug'
      z.object({
        name: z.string(),
        eligibilityCondition: stashEligibilityConditionSchema,
      }),
    ),
  })
  .refine(
    (value) =>
      value.currentEventStart < value.currentEventCheckInCloses &&
      value.currentEventCheckInCloses < value.currentEventEnd,
    "Event timings are impossible. Should have start < checkInCloses < end.",
  )

export const corsOptionsSchema = z.object({
  allowedOrigins: z.array(z.url()),
})

export const configSchema = z.object({
  listen: listenOptionsSchema,
  origin: z.url(),
  frontendOrigin: z.url(),
  cors: corsOptionsSchema,
  session: sessionOptionsSchema,
  cookieSigning: cookieSigningOptionsSchema,
  keycloak: keycloakOptionsSchema,
  mailgun: mailgunOptionsSchema,
  durhack: durhackOptionsSchema,
})

export type Config = z.infer<typeof configSchema>
export type ConfigIn = z.input<typeof configSchema>
