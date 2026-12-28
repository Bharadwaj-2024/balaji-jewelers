const { randomUUID } = require('crypto');
const multer = require('multer');
const { DeleteObjectCommand, PutObjectCommand, S3Client } = require('@aws-sdk/client-s3');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPEG, PNG and WebP images are allowed'));
  },
});

const getR2Config = () => {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL } = process.env;
  const required = { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL };
  const missing = Object.entries(required)
    .filter(([, value]) => !value || value.startsWith('your_') || value.includes('your-'))
    .map(([name]) => name);
  if (missing.length) {
    throw new Error(`Cloudflare R2 is not configured. Set these backend environment variables: ${missing.join(', ')}.`);
  }

  let publicBase;
  try {
    publicBase = new URL(R2_PUBLIC_BASE_URL);
  } catch {
    throw new Error('R2_PUBLIC_BASE_URL must be a valid public bucket URL.');
  }
  if (publicBase.protocol !== 'https:' || publicBase.search || publicBase.hash) {
    throw new Error('R2_PUBLIC_BASE_URL must use HTTPS and must not include a query or fragment.');
  }

  return {
    accountId: R2_ACCOUNT_ID,
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    bucket: R2_BUCKET,
    publicBaseUrl: publicBase.toString().replace(/\/+$/, ''),
  };
};

const createR2Client = ({ accountId, accessKeyId, secretAccessKey }) => new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  forcePathStyle: true,
  credentials: { accessKeyId, secretAccessKey },
});

const uploadProductImage = async (file, productId) => {
  const config = getR2Config();
  const client = createR2Client(config);
  const extension = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }[file.mimetype];
  const key = `balaji-jewellers/products/${productId}/${randomUUID()}.${extension}`;

  await client.send(new PutObjectCommand({
    Bucket: config.bucket,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    CacheControl: 'public, max-age=31536000, immutable',
  }));

  return {
    key,
    url: `${config.publicBaseUrl}/${key.split('/').map(encodeURIComponent).join('/')}`,
  };
};

const deleteStoredImage = async (imageUrl) => {
  const image = new URL(imageUrl);
  const configuredPublicUrl = process.env.R2_PUBLIC_BASE_URL;
  if (!configuredPublicUrl || configuredPublicUrl.startsWith('your_')) {
    if (image.hostname.endsWith('.r2.dev') || image.hostname.endsWith('.r2.cloudflarestorage.com')) {
      throw new Error('R2 image deletion is not configured. Set R2_PUBLIC_BASE_URL in backend/.env.');
    }
    return;
  }
  const config = getR2Config();
  const base = new URL(config.publicBaseUrl);
  const basePath = base.pathname.replace(/\/+$/, '');
  if (image.origin !== base.origin || !image.pathname.startsWith(`${basePath}/`)) return;

  const key = decodeURIComponent(image.pathname.slice(basePath.length + 1));
  if (!key.startsWith('balaji-jewellers/products/')) return;

  const client = createR2Client(config);
  await client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
};

module.exports = { deleteStoredImage, upload, uploadProductImage };
