# Your Portfolio Website: Setup Guide

This is your animated graphic design portfolio. It includes a preloader, smooth scrolling, a custom cursor, magnetic links, a scroll-reactive marquee, image reveals with parallax, about text that lights up as you scroll, and project pages that slide up.

**You never need to touch code.** All text, images and projects are edited in a simple dashboard at `yoursite.netlify.app/admin`.

It's hosted **free** on a subdomain like **`yourname.netlify.app`**.

---

## One-time setup (about 15 minutes)

### Step 1: Put the files on GitHub
1. Create a free account at **github.com**.
2. Click **+ → New repository**. Name it `portfolio`, set it to **Public**, and click **Create repository**.
3. On the empty repo page, click **"uploading an existing file"**.
4. Unzip this folder on your computer. Then drag **everything inside it** (`index.html`, `admin`, `assets`, `content`, `images`, `netlify.toml`, `README.md`) into the upload box. Click **Commit changes**.

### Step 2: Tell the admin panel where your files are
1. On GitHub, open `admin/config.yml` and click the ✏️ pencil icon.
2. Change this line:
   ```
   repo: YOUR-GITHUB-USERNAME/portfolio
   ```
   to your real username, for example `repo: priya-designs/portfolio`.
3. Click **Commit changes**.

### Step 3: Publish it free on Netlify
1. Go to **netlify.com** and **sign up with GitHub**.
2. Click **Add new project → Import an existing project → GitHub** and pick `portfolio`.
3. Leave the build settings empty and click **Deploy**.
4. Go to **Project configuration → Change project name** and type your name. Your site is now live at **`https://yourname.netlify.app`** 🎉

### Step 4: Turn on the login for /admin
1. On GitHub, go to your **profile picture → Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Application name: `Portfolio Admin`
   - Homepage URL: `https://yourname.netlify.app`
   - Authorization callback URL: **`https://api.netlify.com/auth/done`**
2. Click **Register application**, then **Generate a new client secret**. Keep this page open.
3. In Netlify, go to **Project configuration → Access & security → OAuth → Install provider**. Choose **GitHub** and paste the **Client ID** and **Client Secret**. Click **Install**.

✅ Done! Go to **`https://yourname.netlify.app/admin`** and click **Login with GitHub**.

---

## Everyday use

### Add a new project
1. Open **`/admin`**, then **Projects → All projects**.
2. Click **Add project**. New projects appear at the top.
3. Fill in the title, a **URL name** (e.g. `summer-poster`), the category, the year, a **cover image**, the story and the **gallery images**. Upload images straight from your computer.
4. Click **Publish**. The live site updates in about 30–60 seconds.

### Reorder or delete projects
In **Projects**, drag projects up and down by their handle to reorder them. To delete one, use the ✕ on that project. Then click **Publish**.

### Change text, photo, email or socials
Open **Site text & details → Homepage, About & Contact**, make your edits and click **Publish**.

### Tips
- **Italic serif words:** wrap a word in stars in the hero title or contact heading. For example, `crafting *bold* identities` shows "bold" in elegant italics.
- **Card sizes:** each project can be **Normal**, **Tall** or **Wide** (full width). Mixing them makes the grid feel editorial.
- **Filter buttons** are created automatically from your project categories. Spell each category the same way every time.
- **Image size:** export JPGs about **2000px wide** and under **~500 KB** (use squoosh.app) so the site stays fast.
- **Placeholder images:** the sample projects use generated placeholders. Replace them with your real work or delete those projects.

---

## Optional customising

- **Colours and fonts:** open `assets/css/style.css`. The first lines (`:root`) hold the background colour, text colour and accent colour, and you can change those freely.
- **Your own domain later:** in Netlify, go to **Domain management → Add a domain**.
- **Preview on your computer:** opening `index.html` by double-clicking won't load the content, because browsers block it. In the folder, run `python -m http.server` and visit `http://localhost:8000`.

## What's inside
```
index.html              page structure
assets/css/style.css    design + animations
assets/js/main.js       animations + loads your content
content/site.json       your text (edited via /admin)
content/projects.json   your projects (edited via /admin)
images/                 your images (uploads go to images/uploads)
admin/                  the editing dashboard (Decap CMS)
```
