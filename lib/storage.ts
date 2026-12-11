import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | undefined;

function getStorageClient() {
  if (client) return client;

  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("Missing Neon Object Storage environment variables");
  }

  client = new S3Client({
    endpoint,
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true,
  });

  return client;
}

function getBucketName() {
  const bucket = process.env.NEON_STORAGE_BUCKET;

  if (!bucket) {
    throw new Error("NEON_STORAGE_BUCKET is not configured");
  }

  return bucket;
}

export async function uploadObject(
  key: string,
  body: Uint8Array,
  contentType: string,
) {
  await getStorageClient().send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function deleteObject(key: string) {
  await getStorageClient().send(
    new DeleteObjectCommand({
      Bucket: getBucketName(),
      Key: key,
    }),
  );
}

export async function getObjectUrl(key: string) {
  return getSignedUrl(
    getStorageClient(),
    new GetObjectCommand({
      Bucket: getBucketName(),
      Key: key,
    }),
    {
      expiresIn: 3600,
    },
  );
}

export async function getUploadUrl(
  key: string,
  contentType: string,
) {
  return getSignedUrl(
    getStorageClient(),
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: key,
      ContentType: contentType,
    }),
    {
      expiresIn: 300,
    },
  );
}