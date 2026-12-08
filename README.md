# Top Real Estate & Marketing — Website

## Editing the website (no coding)

1. Go to **https://topmarketingpk.com/admin**
2. Click **Sign In with Token** and paste your GitHub access token (see below).
3. Choose what to edit:
   - **Projects → Projects & Societies**: add, remove, reorder (drag) projects, upload logos, set prices, badges, keywords, or hide a project.
   - **Website Settings**: phone, WhatsApp, email, address, social links, banner headline and photos, numbers (Execution section), leadership team, scrolling ticker.
4. Click **Save**. The live website updates by itself in about 1 minute.

### Getting your GitHub access token (one time)
GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
- Repository access: **Only select repositories** → `top-marketing-website`
- Permissions → Repository permissions → **Contents: Read and write**
- Copy the token and keep it private (treat it like a password).

## Project pages & SEO
Every project gets its own page at `topmarketingpk.com/projects/<name>/` (e.g. `/projects/lahore-smart-city/`).
In /admin → Projects, each project has optional "Project page" fields (about text, features, plot sizes,
payment plan, photos). Filling these in helps the page rank on Google.

On every publish Netlify runs `node build.js`, which writes all content into the HTML (so Google can read it)
and creates `sitemap.xml` and `robots.txt`. The finished site is in `dist/` (not stored in GitHub).

## Files
| Path | What it is |
|---|---|
| `content/projects.json` | Projects (edited from /admin) |
| `content/settings.json` | Contact details, banner, numbers, team, ticker (edited from /admin) |
| `images/` | Logo, favicon, project logos; uploads from /admin go to `images/uploads` |
| `admin/` | The editing panel (Sveltia CMS) and its settings (`config.yml`) |
| `index.html`, `style.css`, `script.js`, `render.js` | Page layout, design and code |
| `build.js`, `netlify.toml` | Publish step that builds the finished site into `dist/` |

Brand colours are at the top of `style.css`.

> Previewing on your computer: double-clicking `index.html` won't load the content.
> Use VS Code's "Live Server" extension, or just check the live site.
