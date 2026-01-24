import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'rachidyPortfolioStorage',
  access: (allow) => ({
    'portfolio/*': [
      allow.guest.to(['read']), // Public visitors can view portfolio
      allow.authenticated.to(['read', 'write', 'delete']), // Admin can manage
    ],
    'client-deliveries/*': [
      allow.authenticated.to(['read', 'write', 'delete']), // Admin + Clients (if auth)
      // Note: For specific client isolation, we'd use 'entity' based rules or higher level API logic.
      // For now, authenticated users (clients) generally have read access, 
      // but we will protect the specific paths via the App logic or further signed URL generation.
    ]
  })
});
