import { revalidatePath, revalidateTag } from 'next/cache';

import { timingSafeEqual } from 'node:crypto';

export async function POST(request: Request) {
  const secret = process.env.STRAPI_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const received = Buffer.from(
    request.headers.get('x-strapi-webhook-secret') ?? '',
  );
  const expected = Buffer.from(secret);
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return new Response(null, { status: 401 });
  }

  // Strapi не всегда присылает старый slug. Обновляем также старые адреса и меню.
  revalidateTag('strapi', { expire: 0 });
  revalidatePath('/', 'layout');
  revalidatePath('/[slug]', 'page');
  revalidatePath('/sitemap.xml');
  return Response.json({ revalidated: true });
}
