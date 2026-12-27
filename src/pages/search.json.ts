import { getPosts, plainText } from '../lib/site';

// The text of every post, fetched by the home page only when someone searches.
export async function GET() {
  const posts = await getPosts();
  return Response.json(Object.fromEntries(posts.map((post) => [post.id, plainText(post)])));
}
