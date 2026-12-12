import { WaveText } from "@/components/arc/wave-text/wave-text";
import { ProjectFolder } from "@/components/motion/project-folder";

const posts = [
  {
    id: "scroll-handoff",
    topic: "Animation",
    title: "The frame that showed two pages",
    body: "The laptop preview and full-screen section both showed through during the fade. Switching their visibility on the same scroll frame removed the ghosted text in both directions.",
  },
  {
    id: "screen-capture",
    topic: "Browser APIs",
    title: "When the user stops sharing",
    body: "The browser's Stop sharing button can end a recording outside the app. Listen for the display track's ended event and send it through the same cleanup path as the recorder's Stop button.",
  },
  {
    id: "stacking",
    topic: "CSS",
    title: "The heading behind the canvas",
    body: "A full-screen canvas covered the landing page title. Putting the canvas and heading on explicit layers inside an isolated container kept the title visible and the background interactive.",
  },
];

export function DevReplayBlogSection() {
  return (
    <section className="devreplay-blog" aria-labelledby="devreplay-blog-heading">
      <div className="devreplay-blog-folder">
        <ProjectFolder
          title="DevReplay blogs"
          description="Development write-ups"
          itemLabel="post"
          ariaLabel="Open DevReplay blog posts"
          overlayClassName="devreplay-blog-overlay"
          previews={posts.map((post) => ({
            id: post.id,
            content: (
              <span className="devreplay-blog-thumbnail">
                <span>{post.topic}</span>
                <strong>{post.title}</strong>
              </span>
            ),
            expandedContent: (
              <article className="devreplay-blog-post">
                <p>{post.topic}</p>
                <h3>{post.title}</h3>
                <p>{post.body}</p>
              </article>
            ),
          }))}
        />
      </div>
      <div className="devreplay-blog-copy">
        <h2 id="devreplay-blog-heading" tabIndex={-1}>
          <WaveText text="From debugging to blogging." amplitude={0.16} stagger={0.045} color="#8cffad" />
        </h2>
        <p>
          Turn the bugs you chased and the fixes you found into dev notes worth coming back to.
          Capture what went wrong, what you tried, and what finally worked.
        </p>
        <p className="devreplay-terminal-note"><span aria-hidden="true">&gt; </span>Open the folder to read example posts.</p>
      </div>
    </section>
  );
}
