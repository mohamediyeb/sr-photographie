import { defineBackend } from '@aws-amplify/backend';
import { RemovalPolicy } from 'aws-cdk-lib';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { storage } from './storage/resource';

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  storage,
});

// Set removal policy to DESTROY to delete S3 bucket when stack is deleted
const { bucket } = backend.storage.resources;
bucket.applyRemovalPolicy(RemovalPolicy.DESTROY);

