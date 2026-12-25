# Vishavnath — Dynamic Cinematic Portfolio & CMS

Built with **Next.js 16 (App Router)**, **TypeScript**, **Three.js WebGL**, **TipTap Auto-Styling Editor**, and **MongoDB / Mongoose**.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure MongoDB Atlas in `.env.local` — replace `<db_password>` with your database user password:
   ```env
   MONGO_URI=mongodb+srv://hemudabas0_db_user:YOUR_PASSWORD@fullstack.a6gixjv.mongodb.net/vishavnath_portfolio?retryWrites=true&w=majority
   MONGODB_DB=vishavnath_portfolio
   SESSION_SECRET=your-long-random-secret
   ADMIN_EMAIL=Vishwnath0007@gmail.com
   ```
   > Even before MongoDB is connected, the portfolio renders all resume content automatically from `lib/defaultData.ts`.

3. Run in development:
   ```bash
   npm run dev
   ```
   - Public Portfolio: http://localhost:3000
   - Admin Dashboard: http://localhost:3000/admin

4. First-time Admin Setup:
   Once MongoDB connects, visit `/admin/login` to create your admin account. All resume collections auto-seed immediately into the **`vishavnath_portfolio`** database, visible right inside **MongoDB Compass**:
   - `site_settings`
   - `expertise`
   - `experiences`
   - `education`
   - `competencies`
   - `inquiries`
   - `admin_users`

## Key Features

- **Preserved Brand Theme**: Deep midnight navy (`#070c13`), electric mint (`#65f1cf`), Manrope Variable typography, and `/v.svg` mark.
- **Cinematic Scroll-Driven Three.js Scene**: Custom GLSL shader mountain terrain, ascending SEO growth trajectory spline with light pulses, architectural career monoliths, orbital AEO/GEO rings, ambient starfield, mouse parallax, and a vertical chapter progress rail inspired by EverSwap.
- **TipTap Auto-Styling Editor**: Paste plain resume text or click **Auto-Style** to automatically format headings, bullet lists, metrics (`8+ years`, `%`), and SEO keywords (`SEO`, `AEO`, `GEO`, `GA4`, `GBP`, `Core Web Vitals`) in the exact portfolio theme.
- **Full Admin Dashboard (`/admin`)**: Edit Hero, Stats, Expertise, Experience, Education, Competencies, About, Personal Details (with public visibility toggle), Contact, SEO metadata, password, and Contact Inquiries inbox.
