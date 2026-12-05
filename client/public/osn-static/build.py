"""
OSNepal static content pages.

Run:  python3 build.py
Output: ./dist  (copy its contents next to your Vite build, see nginx.conf)

To add a page or blog post, add one entry to PAGES or POSTS below and re-run.
"""
import json
import pathlib
import shutil

SITE = "https://osnepal.keshavroka.com.np"
AUTHOR = "Keshav Roka"          # change if you want a different byline
REPO = "https://github.com/keshavroka55/OSNepal"
UPDATED = "2026-12-05"          # used for lastmod and article dates
OUT = pathlib.Path("dist")

# ---------- Shared CSS: same tokens as client/src/styles/tokens.css ----------
CSS = """
:root{--bg:#f6f7f9;--surface:#fff;--raised:#eef0f4;--border:#d9dce3;--text:#14161b;--muted:#555b69;
--primary:#2250e0;--primary-hover:#1b43c0;--on-primary:#fff;--shadow:0 2px 8px -2px rgb(20 22 27/.10)}
.dark{--bg:#0e1014;--surface:#15181e;--raised:#1d212a;--border:#2b303b;--text:#e9ebf0;--muted:#9ba2b1;
--primary:#7b9cff;--primary-hover:#9ab4ff;--on-primary:#0a1128;--shadow:none}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);line-height:1.65;
font-family:'Inter Variable',Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}
a{color:var(--primary)}a:hover{color:var(--primary-hover)}
:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
.wrap{max-width:720px;margin:0 auto;padding:0 20px}
header{background:var(--surface);border-bottom:1px solid var(--border)}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;max-width:960px}
.brand{display:flex;align-items:center;gap:8px;font-weight:600;color:var(--text);text-decoration:none}
.brand img{width:28px;height:28px;border-radius:6px}
nav{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;font-size:.9rem}
nav a{color:var(--muted);text-decoration:none}nav a:hover{color:var(--text)}
button.theme{background:var(--raised);color:var(--text);border:1px solid var(--border);border-radius:6px;padding:4px 10px;cursor:pointer}
main{padding:40px 0 56px}
h1{font-size:2rem;line-height:1.2;margin:0 0 12px}
h2{font-size:1.3rem;margin:32px 0 8px}
h3{font-size:1.05rem;margin:0 0 4px}
.lead{font-size:1.1rem;color:var(--muted);margin:0 0 24px}
.meta{color:var(--muted);font-size:.875rem;margin-bottom:24px}
.grid{display:grid;gap:12px;margin:16px 0}
@media(min-width:640px){.grid.two{grid-template-columns:1fr 1fr}}
.card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px;box-shadow:var(--shadow)}
.card p{margin:0;color:var(--muted)}
.btn{display:inline-block;background:var(--primary);color:var(--on-primary);padding:10px 18px;border-radius:8px;
font-weight:600;text-decoration:none;margin-top:16px}
.btn:hover{background:var(--primary-hover);color:var(--on-primary)}
details{background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px 16px;margin:8px 0}
summary{cursor:pointer;font-weight:600}
footer{border-top:1px solid var(--border);background:var(--surface);color:var(--muted);font-size:.875rem;padding:24px 0}
footer .wrap{max-width:960px;display:flex;flex-wrap:wrap;gap:8px 20px}
footer a{color:var(--muted)}
"""

# ---------- Shared JS: theme toggle (adds the same .dark class the app uses) ----------
JS = """
(function(){
  var root=document.documentElement,key='osn-theme';
  var saved=null;try{saved=localStorage.getItem(key)}catch(e){}
  var dark=saved?saved==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark',dark);
  document.addEventListener('click',function(e){
    if(!e.target.closest('.theme'))return;
    var on=root.classList.toggle('dark');
    try{localStorage.setItem(key,on?'dark':'light')}catch(err){}
  });
})();
"""

NAV = [("/discover", "Discover"), ("/about", "About"), ("/how-it-works", "How it works"),
       ("/blog", "Blog"), ("/faq", "FAQ")]
FOOT = [("/about", "About"), ("/contact", "Contact"), ("/community-guidelines", "Guidelines"),
        ("/privacy", "Privacy"), ("/terms", "Terms")]


def cards(items, two=True):
    """Render [(title, text), ...] as a grid of cards."""
    inner = "".join(f"<div class='card'><h3>{t}</h3><p>{d}</p></div>" for t, d in items)
    return f"<div class='grid{' two' if two else ''}'>{inner}</div>"


def cta(label="Join OSNepal", href="/register"):
    return f"<a class='btn' href='{href}'>{label}</a>"


def render(path, title, desc, body, schema=None, og_type="website"):
    """Wrap a page body in the shared layout, with full SEO head tags."""
    url = f"{SITE}{path}"
    nav = "".join(f"<a href='{h}'>{t}</a>" for h, t in NAV)
    foot = "".join(f"<a href='{h}'>{t}</a>" for h, t in FOOT)
    ld = f"<script type='application/ld+json'>{json.dumps(schema)}</script>" if schema else ""
    return f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" href="/oslogo.png">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="Open Source Nepal">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/static-assets/site.css">
{ld}
</head><body>
<header><div class="wrap">
<a class="brand" href="/"><img src="/oslogo.png" alt="">OSNepal</a>
<nav aria-label="Main">{nav}<button class="theme" type="button" aria-label="Toggle dark mode">Theme</button></nav>
</div></header>
<main><div class="wrap">{body}</div></main>
<footer><div class="wrap"><span>© OSNepal</span>{foot}<a href="{REPO}">GitHub</a></div></footer>
<script src="/static-assets/site.js"></script>
</body></html>"""


# ---------- Core pages ----------
PAGES = [
    dict(slug="about", title="About OSNepal – Connecting Nepal's Tech Community",
         desc="OSNepal is a community platform connecting developers, students and founders in Nepal to discover open-source projects and find collaborators.",
         body=f"""<h1>About OSNepal</h1>
<p class="lead">A community-driven platform connecting developers, students, startup founders and technology enthusiasts across Nepal.</p>
<p>Finding open-source projects, the right collaborators and people with similar interests is hard in Nepal. Many developers have ideas, skills and projects, but no common place to show their work, find teammates and get useful feedback.</p>
<p>OSNepal makes it easier to discover local projects, connect with developers, work together on real ideas, and grow Nepal's technology and startup ecosystem. Whether you are a student looking for a first collaboration, a developer building open source, or a founder searching for teammates, you can connect and build here.</p>
<h2>Our mission</h2>
<p>To make technology collaboration more accessible in Nepal. We help people discover open-source projects, find co-founders and teammates, share their work, exchange feedback and contribute to meaningful projects. Great projects grow when the right people come together.</p>
<h2>Our vision</h2>
<p>A connected technology ecosystem in Nepal where anyone can find opportunities, contribute to open source, meet like-minded people and turn ideas into impactful products.</p>
{cta("Explore projects", "/discover")}"""),

    dict(slug="why-i-built-osnepal", title="Why I Built OSNepal – Finding Collaborators in Nepal",
         desc="The story behind OSNepal: why finding open-source projects and teammates in Nepal was hard, and how I'm trying to fix it.",
         body=f"""<h1>Why I built OSNepal</h1>
<p class="meta">By {AUTHOR} · Updated {UPDATED}</p>
<p>I started OSNepal because discovering open-source projects and finding people to collaborate with in Nepal was not easy. Many students, developers and early-stage founders have ideas or projects, but struggle to find the right teammates, get feedback from users, or meet people who share their interests.</p>
<p>Most platforms focus on professional networking or on launching finished products. There was no easy way to find local projects and get involved from the very beginning.</p>
<p>I wanted a place where people can share what they are working on, find collaborators, meet potential co-founders, test their ideas and grow projects together. OSNepal is that place, and it is still growing with the community.</p>
<p>If you have a project, an idea or a skill to offer, <a href="/register">join OSNepal</a> and say hello.</p>"""),

    dict(slug="how-it-works", title="How OSNepal Works – Share Projects, Find Teammates",
         desc="Discover projects, find collaborators by skill and role, send join requests and build a portfolio from real work on OSNepal.",
         body=f"""<h1>How OSNepal works</h1>
<p class="lead">OSNepal focuses on real projects and meaningful collaboration, not just networking.</p>
{cards([("Share your project", "Post what you are building, its stage, and the roles you need."),
        ("Discover what others build", "Browse local startups, open-source, learning and hardware projects."),
        ("Find collaborators", "Search people by skills and roles, then connect."),
        ("Join or invite", "Send a request to join a project, or accept requests to yours.")])}
<h2>What makes it different</h2>
<p>You can showcase your actual work, share your contributions and build a portfolio around projects you have worked on. The aim is that people do not just talk about ideas, they find others to build them with.</p>
{cta("Browse projects", "/discover")}"""),

    dict(slug="problems-we-solve", title="The Challenges Facing Nepal's Tech Community – OSNepal",
         desc="Project discovery, finding collaborators, building a portfolio and getting feedback: the gaps OSNepal is built to close.",
         body=f"""<h1>The challenges facing Nepal's tech community</h1>
<p class="lead">Nepal has talented students, developers and aspiring entrepreneurs. Finding ways to work together is the hard part.</p>
{cards([("Project discovery", "Open-source projects and local initiatives are scattered across platforms and communities. <a href='/blog/find-open-source-projects-nepal'>How to find them</a>."),
        ("Finding collaborators", "Developers struggle to find teammates with the right skills and shared interests. <a href='/blog/find-cofounder-nepal'>Finding a co-founder</a>."),
        ("Building a portfolio", "Students need real projects to show their skills. <a href='/blog/build-developer-portfolio-nepal-students'>Build yours</a>."),
        ("Getting feedback", "Early builders need a way to reach users and learn what to improve."),
        ("Connecting the ecosystem", "Developers, founders and enthusiasts need better ways to find one another.")], two=False)}
<p>OSNepal brings these opportunities together in one community-driven place.</p>
{cta()}"""),

    dict(slug="for-students", title="OSNepal for Students – Your First Real Project in Nepal",
         desc="Students in Nepal: find a first collaboration, join learning projects and build a portfolio from real work on OSNepal.",
         body=f"""<h1>OSNepal for students</h1>
<p class="lead">Turn coursework and curiosity into projects people can see.</p>
{cards([("Join a learning project", "Find projects that welcome beginners and mentors."),
        ("Build a portfolio", "Show contributions and finished work, not just a CV."),
        ("Meet teammates", "Connect with students and developers who share your interests."),
        ("Ask for feedback", "Share early work and hear what to improve.")])}
{cta("Find a project", "/discover")}"""),

    dict(slug="for-developers", title="OSNepal for Developers – Publish Open Source, Find Contributors",
         desc="Developers in Nepal: publish your open-source project, find contributors and connect with other builders on OSNepal.",
         body=f"""<h1>OSNepal for developers</h1>
<p class="lead">Share what you are building and find people who want to help.</p>
{cards([("Publish your project", "List it with its stage, stack and the roles you need."),
        ("Find contributors", "Receive join requests from people with matching skills."),
        ("Discover local work", "Browse Nepali open-source and hardware projects."),
        ("Join the conversation", "Post ideas and questions in the Ecosystem spaces.")])}
{cta("Share a project", "/register")}"""),

    dict(slug="for-founders", title="OSNepal for Founders – Find Co-Founders, Test Your Idea",
         desc="Founders in Nepal: find co-founders and teammates, share an early idea and get feedback on OSNepal.",
         body=f"""<h1>OSNepal for founders</h1>
<p class="lead">Find the people and feedback you need before you launch.</p>
{cards([("Find a co-founder", "Meet technical and business partners with complementary skills."),
        ("Test your idea", "Share it early and learn what people actually need."),
        ("Recruit teammates", "Describe the roles you need and review join requests."),
        ("Get seen", "Show your project to Nepal's developer and startup community.")])}
{cta("Post your idea", "/register")}"""),

    dict(slug="community-guidelines", title="Community Guidelines – OSNepal",
         desc="How to take part in OSNepal: be specific, be kind, critique the work not the person, and no spam.",
         body="""<h1>Community guidelines</h1>
<p class="lead">Simple rules that keep OSNepal useful for everyone.</p>
<h2>Be specific and honest</h2><p>Describe your project, what you need, and your real commitment. Do not exaggerate progress.</p>
<h2>Critique the work, not the person</h2><p>Give feedback before you ask for it, and keep it constructive.</p>
<h2>No spam or pure self-promotion</h2><p>Share progress and lessons, not repeated advertising.</p>
<h2>Respect privacy</h2><p>Do not share other people's personal information.</p>
<p>To report a problem, see the <a href="/contact">contact page</a>.</p>"""),

    dict(slug="contact", title="Contact OSNepal",
         desc="Get in touch with OSNepal: report a problem, suggest a feature or ask a question.",
         body=f"""<h1>Contact OSNepal</h1>
<p class="lead">Questions, bugs or ideas are welcome.</p>
<p>The fastest way is to <a href="{REPO}/issues">open an issue on GitHub</a>.</p>
<p>You can also message the team through your OSNepal account after you <a href="/login">sign in</a>.</p>"""),
]

FAQ = [
    ("What is OSNepal?", "A community platform where developers, students and founders in Nepal share projects, find collaborators and get feedback."),
    ("How do I find a project to join?", "Open Discover, filter by type, stage or skills, and send a join request to the project owner."),
    ("How do I find a co-founder?", "Share your idea with the roles you need, browse people by skills, and connect with those who fit."),
    ("Can I share an idea that is not built yet?", "Yes. Early ideas are welcome, and the Ecosystem spaces are a good place to get feedback."),
    ("How do join requests work?", "You send a request to a project; the owner reviews it and accepts or declines."),
]
faq_html = "<h1>Frequently asked questions</h1>" + "".join(
    f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)
PAGES.append(dict(
    slug="faq", title="OSNepal FAQ – Joining Projects, Co-Founders and Feedback",
    desc="Answers about joining projects, finding co-founders, sharing ideas and how join requests work on OSNepal.",
    body=faq_html,
    schema={"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q,
         "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}))

# ---------- Blog posts (add more entries here) ----------
POSTS = [
    dict(slug="find-open-source-projects-nepal",
         title="How to Find Open-Source Projects to Contribute to in Nepal",
         desc="A practical way to find open-source projects in Nepal, pick one that fits your skills and make your first contribution.",
         body="""<p>Open-source projects in Nepal exist, but they are spread across GitHub, Discord groups and campus communities, which makes them easy to miss.</p>
<h2>Start with what you can do</h2>
<p>List your skills and what you want to learn. A beginner in React should look for front-end issues, not infrastructure.</p>
<h2>Where to look</h2>
<p>Browse the <a href="/discover">OSNepal project directory</a>, check local developer communities, and search GitHub for repositories by Nepali maintainers.</p>
<h2>Pick a project you can reach</h2>
<p>Choose a project with recent activity and a maintainer who replies. Read the README, then send a short join request saying what you can help with.</p>
<h2>Start small</h2>
<p>Fix a typo, improve documentation or take a labelled beginner issue. Small, finished contributions build trust.</p>"""),
    dict(slug="find-cofounder-nepal",
         title="How to Find a Co-Founder or Teammates in Nepal",
         desc="How to find a co-founder or teammates in Nepal: define the roles you need, share your idea early and test working together.",
         body="""<p>Most early projects stall because one person cannot cover every skill. A good co-founder fills the gap rather than copying you.</p>
<h2>Define the role</h2>
<p>Write down what you need: a designer, a backend developer, someone to talk to users. Be clear about time commitment and expectations.</p>
<h2>Share the idea early</h2>
<p>Post your project with its stage and open roles on <a href="/for-founders">OSNepal</a>. Specific posts attract specific people.</p>
<h2>Work together first</h2>
<p>Run a small trial project for a few weeks before agreeing on anything long term. You learn more about a person from shipping together than from talking.</p>"""),
    dict(slug="build-developer-portfolio-nepal-students",
         title="Building a Developer Portfolio in Nepal With Real Projects",
         desc="Students in Nepal can build a portfolio employers trust by contributing to real projects instead of only tutorials.",
         body="""<p>A list of tutorial clones says little. Real projects show that you can work with others, read existing code and finish things.</p>
<h2>Choose real work</h2>
<p>Join a project that has users or a team, even a small one. Contributions to someone else's codebase stand out.</p>
<h2>Show your part</h2>
<p>For each project, write what you built, which tools you used and what you learned. Link the repository and a live demo.</p>
<h2>Keep it current</h2>
<p>Update your <a href="/for-students">OSNepal profile</a> as you finish work, so your portfolio grows with you.</p>"""),
]


def write(path, html):
    """Write html to dist/<path>/index.html."""
    target = OUT / path.strip("/") / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "static-assets").mkdir(parents=True)
    (OUT / "static-assets" / "site.css").write_text(CSS.strip(), encoding="utf-8")
    (OUT / "static-assets" / "site.js").write_text(JS.strip(), encoding="utf-8")

    urls = []
    for p in PAGES:
        write(p["slug"], render(f"/{p['slug']}", p["title"], p["desc"], p["body"], p.get("schema")))
        urls.append(f"/{p['slug']}")

    # Blog index
    items = "".join(
        f"<div class='card'><h3><a href='/blog/{p['slug']}'>{p['title']}</a></h3><p>{p['desc']}</p></div>"
        for p in POSTS)
    write("blog", render("/blog", "OSNepal Blog – Open Source, Collaboration and Careers in Nepal",
                         "Guides for developers, students and founders in Nepal on open source, finding teammates and building projects.",
                         f"<h1>OSNepal blog</h1><p class='lead'>Guides for Nepal's builders.</p><div class='grid'>{items}</div>"))
    urls.append("/blog")

    # Blog posts with Article structured data
    for p in POSTS:
        path = f"/blog/{p['slug']}"
        schema = {"@context": "https://schema.org", "@type": "Article", "headline": p["title"],
                  "description": p["desc"], "datePublished": UPDATED, "dateModified": UPDATED,
                  "author": {"@type": "Person", "name": AUTHOR},
                  "publisher": {"@type": "Organization", "name": "Open Source Nepal"},
                  "mainEntityOfPage": f"{SITE}{path}", "image": f"{SITE}/og-image.jpg"}
        body = f"<h1>{p['title']}</h1><p class='meta'>By {AUTHOR} · Updated {UPDATED}</p>{p['body']}{cta('Explore projects', '/discover')}"
        write(path, render(path, p["title"], p["desc"], body, schema, og_type="article"))
        urls.append(path)

    # Sitemap for these pages (merge into your main sitemap or list it in an index)
    entries = "".join(f"<url><loc>{SITE}{u}</loc><lastmod>{UPDATED}</lastmod></url>" for u in urls)
    (OUT / "sitemap-content.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>',
        encoding="utf-8")
    print(f"Built {len(urls)} pages into {OUT}/")


if __name__ == "__main__":
    main()
