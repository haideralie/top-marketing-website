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

## Files
| Path | What it is |
|---|---|
| `content/projects.json` | Projects (edited from /admin) |
| `content/settings.json` | Contact details, banner, numbers, team, ticker (edited from /admin) |
| `images/` | Logo, favicon, project logos; uploads from /admin go to `images/uploads` |
| `admin/` | The editing panel (Sveltia CMS) and its settings (`config.yml`) |
| `index.html`, `style.css`, `script.js` | Page layout, design and code |

Brand colours are at the top of `style.css`.

> Previewing on your computer: double-clicking `index.html` won't load the content.
> Use VS Code's "Live Server" extension, or just check the live site.
