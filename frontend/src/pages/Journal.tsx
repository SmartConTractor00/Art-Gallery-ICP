import { ImageContainer } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { journal } from "../content/placeholders.ts";

export function Journal() {
  return (
    <PageLayout title="Journal">
      <h1>Journal</h1>
      {journal.map((post) => (
        <ImageContainer key={post.id} image={post.image}>
          <h2>{post.title}</h2>
          <p>{post.date}</p>
          <p>{post.text}</p>
        </ImageContainer>
      ))}
    </PageLayout>
  );
}
