# Kobalt

**Kobalt** is a theme for Flarum 2 with rounded discussion cards and a layout built around the accent color **`#4d698e`**. It brings discussions, software projects, and community features together in one interface.

Use **Kobalt Studio** in the admin panel to configure navigation, the home page banner, featured content, project cards, and layout. Members can use personal shortcuts, a getting-started checklist, and a reading mode.

**Package** `el-choco/kobalt` · **Version** `0.1.0-beta.4` · **License** MIT

> Kobalt is in beta. Check that the requested version is listed on Packagist before running the Composer command. For a local package, follow [Install from a ZIP archive](#install-from-a-zip-archive).

![Kobalt desktop preview with sample data](preview/desktop.png)

[Interactive preview](preview/index.html) · [Mobile preview](preview/mobile.png) · [License](LICENSE)

The preview uses sample data. Your forum displays its own content and enabled extensions. Download the HTML preview to open it in your browser. GitHub displays it as source.

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Install with Composer](#install-with-composer)
- [Install from a ZIP archive](#install-from-a-zip-archive)
- [Kobalt Studio](#kobalt-studio)
- [Extensions and integrations](#extensions-and-integrations)
- [Updating](#updating)
- [Data storage and permissions](#data-storage-and-permissions)
- [Frequently asked questions](#frequently-asked-questions)
- [Development](#development)

## Features

### Forum layout

- Rounded discussion cards with author, date, and available post excerpts.
- Configurable accent color, feed width, corner radius, and card spacing.
- Light and dark styles that follow the active Flarum color scheme.
- A configurable home page banner with three background styles and an optional glass effect.
- A focus card for important content inside the banner.
- Up to three Orbit shortcuts in the center of the header.
- A widget strip above the feed that scrolls horizontally on narrow screens.
- A configurable footer with an information block, four link columns, and social links.
- A compact control for starting discussions.
- An optional action bar for replies, reactions, and sharing.
- Category-colored card accents and a red border for Super Sticky discussions.

### Featured content and projects

- A featured card for an existing discussion or custom content with text, an image, and a link.
- Up to three software project cards with version, download, documentation, support, and source code links.
- Optional display of the published version and file page from Depot.
- A toolbox inside a software or support discussion.
- Category notices with custom text and an optional link.
- Content modes for support, guides, and software discussions.

### Member features

- **My workspace** holds up to eight personal shortcuts and lets members pin discussions directly.
- **Getting started** offers a checklist of up to five steps for visitors.
- **Since your last visit** shows selected new discussions, replies, and updated Depot downloads.
- **Support filters** show All, Open, and Solved with FoF Best Answer.
- **My topics** shows discussions from categories followed with FoF Follow Tags.
- **Reading mode** hides side navigation and lets readers choose font size and line spacing.
- **Guide outlines** link to headings in the first post once it has loaded.

### Admin settings

Kobalt Studio has ten sections with a live preview. **German and English** interface translations are included. Install and enable the corresponding Flarum language pack for your forum language.

## Requirements

| Requirement | Supported range |
| --- | --- |
| Flarum | `^2.0.2`, starting at 2.0.2 within the 2.x series |
| PHP | `^8.3`, covering PHP 8.3 and later 8.x releases |
| Composer | Used for installation and updates |
| Browser | A current browser with support for modern CSS features |

Kobalt targets Flarum 2. Its base theme runs without Admin Console, a dedicated worker, a cron job, or other extensions.

Local checks used Flarum 2.0.2. Use a test installation to check new combinations of Flarum versions and extensions.

## Install with Composer

If you installed Kobalt from a local ZIP and want to use Packagist, first follow [Switch from a ZIP archive to Packagist](#switch-from-a-zip-archive-to-packagist).

### Standard Flarum 2 installation

Run the commands from the forum root as the user that manages the Flarum installation. This example uses `/var/www/flarum` and `www-data`.

```bash
cd /var/www/flarum
runuser -u www-data -- composer require el-choco/kobalt:"0.1.0-beta.4" --update-no-dev --minimal-changes --no-scripts --no-interaction
```

After installation, go to **Extensions** in the admin panel, disable the previous theme, and enable **Kobalt**. Then rebuild the cache.

```bash
cd /var/www/flarum
runuser -u www-data -- php flarum cache:clear --force
```

If OPcache still serves old PHP files, reload the PHP-FPM service for your installation. Then reload the forum in your browser.

### CrazyMax with Docker Compose

This example uses the Compose service **`flarum`**, the container user **`flarum`**, and **`/opt/flarum`** as the Flarum directory. Run the commands on the Docker host in the directory containing the Compose file for your running installation.

For Portainer, use the configuration for the running stack. You can install the theme in the existing container.

```bash
cd /mnt/wdblue/flarum2

docker compose exec -T --user flarum \
  --env COMPOSER_HOME=/data/extensions/composer-home \
  --workdir /opt/flarum flarum \
  composer require el-choco/kobalt:"0.1.0-beta.4" \
  --update-no-dev --minimal-changes --no-scripts --no-interaction && \
docker compose exec -T --user flarum flarum extension sync
```

After successful installation, `extension sync` saves the extension list for CrazyMax persistence. Keep the persistent `/data` volume.

Disable the previous theme, enable Kobalt in the admin panel, and run the following commands.

```bash
docker compose exec -T --user flarum --workdir /opt/flarum \
  flarum php flarum cache:clear --force && \
docker compose exec -T flarum s6-svc -r /run/service/php-fpm
```

The second command restarts PHP-FPM in the CrazyMax container so it loads the new package version. Web requests may be interrupted briefly. Reload the forum afterward.

If you only have the running container, use `docker exec --user flarum --workdir /opt/flarum flarum2-flarum-1 ...` in place of `docker compose exec -T --user flarum --workdir /opt/flarum flarum ...`. The Compose service is `flarum` in this example and the container is `flarum2-flarum-1`.

The `extension sync` and `s6-svc` commands are specific to the CrazyMax image. For other images, follow their instructions for the installation user, persistence, and PHP service management.

## Install from a ZIP archive

The file `kobalt-0.1.0-beta.4.zip` includes the compiled JavaScript. You can install it on the forum server without Node.js.

### CrazyMax from a ZIP archive

Copy the ZIP file to `/tmp/kobalt-0.1.0-beta.4.zip` on the Docker host. This example uses the existing `/mnt/wdblue/flarum2/data:/data` mount.

```bash
install -d -m 755 /mnt/wdblue/flarum2/data/theme-sources
unzip /tmp/kobalt-0.1.0-beta.4.zip -d /mnt/wdblue/flarum2/data/theme-sources
cd /mnt/wdblue/flarum2

docker compose exec -T --user flarum flarum \
  test -r /data/theme-sources/kobalt-0.1.0-beta.4/composer.json
```

Once the container can read the file, configure the local Composer repository and install the package.

```bash
docker compose exec -T --user flarum \
  --env COMPOSER_HOME=/data/extensions/composer-home \
  --workdir /opt/flarum flarum \
  composer config --global repositories.kobalt \
  '{"type":"path","url":"/data/theme-sources/kobalt-0.1.0-beta.4","options":{"symlink":false,"versions":{"el-choco/kobalt":"0.1.0-beta.4"}}}' && \
docker compose exec -T --user flarum \
  --env COMPOSER_HOME=/data/extensions/composer-home \
  --workdir /opt/flarum flarum \
  composer require el-choco/kobalt:"0.1.0-beta.4" \
  --update-no-dev --minimal-changes --no-scripts --no-interaction && \
docker compose exec -T --user flarum flarum extension sync
```

Enable Kobalt, then rebuild the cache and restart PHP-FPM as described in [CrazyMax with Docker Compose](#crazymax-with-docker-compose). Keep the source directory under `/data/theme-sources` while Composer references it. This setup uses the existing container mount.

### Standard Flarum 2 installation from a ZIP archive

Extract the ZIP outside the public web directory. This example uses `/var/www/flarum` and `www-data`.

```bash
install -d -m 755 /var/www/flarum-theme-sources
unzip /tmp/kobalt-0.1.0-beta.4.zip -d /var/www/flarum-theme-sources
cd /var/www/flarum

runuser -u www-data -- composer config repositories.kobalt \
  '{"type":"path","url":"/var/www/flarum-theme-sources/kobalt-0.1.0-beta.4","options":{"symlink":false,"versions":{"el-choco/kobalt":"0.1.0-beta.4"}}}' && \
runuser -u www-data -- composer require el-choco/kobalt:"0.1.0-beta.4" \
  --update-no-dev --minimal-changes --no-scripts --no-interaction
```

Disable the previous theme, enable Kobalt, and rebuild the cache as `www-data` with `php flarum cache:clear --force`. Keep the source directory while you use the local Composer repository.

## Kobalt Studio

Go to **Administration → Extensions → Kobalt**.

The live preview uses sample content to show your unsaved changes. Select **Save Changes** to apply them to Flarum, then reload the forum. **Apply defaults** fills the form with default values. Save the form to apply them.

### 1. Orbit

Add up to three links to the center of the header. Set a label and destination for each link. Kobalt hides entries with empty destinations or unavailable named routes.

| Example destination | Opens |
| --- | --- |
| `@index` | Flarum's registered index route |
| `@depot.index` | The Depot index when the route is available |
| `@tags` | The tags index when the route is available |
| `downloads` | A path relative to the forum's base URL |
| `/downloads` | A path relative to the domain root |
| `https://example.org/handbuch` | An external HTTPS address |

If Flarum runs in a subdirectory, paths beginning with `/` still start at the domain root. External destinations must use HTTPS.

### 2. Stage

- Show or hide the home page banner.
- Set a custom heading and description. Leave either field empty to use the existing forum text.
- Choose an **Orbit**, **Grid**, or **Gradient** background.
- Enable the optional glass effect.
- Configure the focus card's section label, title, description, link label, and destination.

Use the focus card to link to a download, announcement, or guide. Kobalt can display the banner even after a visitor dismisses Flarum's welcome area.

### 3. Featured

Choose a source for the featured card.

- **Custom content** uses a title, a short description, an optional image, and a destination.
- **Existing discussion** accepts an ID, a slug, or a discussion link from your forum. Leave the title empty to use the discussion title.

The values `28`, `28-serverlotse`, and `/d/28-serverlotse` can all point to the same discussion. Kobalt displays a featured discussion when the visitor has permission to load its title through the API.

### 4. Projects

Configure up to three project cards. Each can display the project name, a manually entered version, and links to the download, documentation, support, and source code.

Enter a Depot slug to display the published version and link to the file page. The slug is the part after `/downloads/f/` in the file URL. Kobalt falls back to the manually entered version when Depot data is unavailable. Leave the project name blank to hide the card.

A project can also appear as a toolbox inside a discussion. Set the matching support discussion link or assign the project to a category with the **Software** mode. Enable the toolbox under **Comfort**.

### 5. Community

**Since your last visit** shows signed-in members a selection of new discussions, replies, and Depot releases. The first visit sets the baseline. A home page visit starts a new visit window after a gap of at least 30 minutes between home page visits. The overview shows a selection of activity.

**Support filters** add All, Open, and Solved to categories configured as Q&A with FoF Best Answer. A link takes readers directly to the best answer when it is available.

**My topics** gives signed-in members a view of discussions from categories they follow with FoF Follow Tags.

### 6. Comfort

| Feature | What it does |
| --- | --- |
| My workspace | Shows up to eight personal shortcuts on the home page. Members can pin or unpin a discussion from inside it. |
| Getting started | Shows the configured getting-started checklist on the home page. |
| Reading mode | Hides side navigation in discussions and offers font size and line spacing controls. |
| Toolbox | Displays matching project information inside a discussion. |
| Category notices | Displays notices configured under Categories. |
| Content modes | Applies the Support, Guide, or Software features configured under Categories. |

All six features are off by default. Enable each one independently.

The workspace is available to signed-in members. Reading mode offers **15, 17, or 19 px** font sizes and **1.6, 1.8, or 2** line spacing. Leaving the discussion ends reading mode. The browser remembers the selected values.

### 7. Getting started

Create up to five steps with a title and a destination for each. Only steps with both fields filled in appear. Enable the checklist under **Comfort**.

| Step | Title | Destination |
| --- | --- | --- |
| 1 | Welcome to the forum | Your welcome discussion |
| 2 | Read our rules | Your terms of use |
| 3 | Explore the tools | The downloads index |
| 4 | Introduce yourself | An introductions discussion |
| 5 | Start your first project | A relevant guide |

Visitors check off each step themselves. Opening a link leaves the step unchecked. If you change a step's title or destination, Kobalt treats it as a new step. Guests can use the checklist in their browser too.

### 8. Categories

Configure up to three rules by category slug. For `/t/docker`, enter `docker`. If a discussion matches multiple rules, the first configured match applies.

Each rule can include a notice, an optional link, and a content mode.

| Mode | What it adds to the discussion |
| --- | --- |
| Standard | The standard discussion layout |
| Support | Open or Solved status and a best-answer link when available. Requires FoF Best Answer. |
| Guide | A table of contents from the `h2` and `h3` headings in the loaded first post. |
| Software | The assigned project's toolbox when enabled. |

Notices appear in the category view and in its discussions. Enable category notices or content modes under **Comfort**.

A guide outline includes up to 30 headings. When a visitor opens a later reply directly and the first post has yet to load, the outline offers a link to the first post.

### 9. Footer

Kobalt includes a built-in footer that is off by default. If Modern Footer is active, turn off its output or disable the extension before enabling the Kobalt footer.

Under **Footer → General**, you can:

- Display the footer on all pages, on the home page only, or everywhere except discussions.
- Choose **Soft** or **Kobalt blue**. Soft follows the light or dark color scheme.
- Show or hide the footer on mobile devices.
- Set 0, 56, 72, or 96 px of extra space below the footer for a fixed mobile navigation bar. Kobalt accounts for the device's safe area separately.
- Configure an information block with an optional existing forum logo, a title, and a description. An empty title uses the forum name.
- Set the copyright text. `© {year} {forum}` inserts the current year and forum name. Leave the field empty to hide the copyright text.
- Show a back-to-top button.

Under **Link columns**, configure and enable up to four columns individually. Each has a title, an optional Font Awesome icon, and up to six links. Suggested columns include Community, Software, Help, and Legal. Kobalt displays links with a label and a valid destination and hides empty columns.

Under **Social links**, add up to four entries with labels, destinations, and optional icons. They appear in the information block. Use icons available in the loaded font, such as `fab fa-github`, `fab fa-discord`, or `fas fa-book`. Labels remain visible without icons.

Internal links use forum navigation. External HTTPS links open in a new tab. The same destination rules apply as in Orbit. Footer fields accept plain text only.

The live preview shows your draft regardless of which pages you select for display. The forum applies those page filters after you save and reload.

### 10. Layout

- Accent color, `#4d698e` by default.
- Feed width options Standard, Wide, and Narrow.
- Corner radius options Soft, Round, and Subtle.
- Card spacing options Airy and Compact.
- Compact discussion composer and widget strip.
- Shoutbox message area height.
- Discussion action bar and category-colored card accents.

**Super Sticky discussions have a 4 px red left border in `#e74c3c`.** It takes precedence over the category accent. Stickiest handles pinning and sorting.

The post column in a discussion has a maximum width of `150ch`, subject to available screen space. The theme sets this value directly, outside the Studio settings.

In the action bar, **Reply** opens the discussion and **Share** uses the browser's sharing feature or copies the link. Kobalt uses FoF Reactions' picker when the visitor can access and react to the first post. Otherwise, Kobalt may link to the first post. Available reactions appear with their total count.

## Extensions and integrations

These extensions are optional. Use versions compatible with Flarum 2.

| Extension | How Kobalt uses it |
| --- | --- |
| FoF Forum Widgets Core | Shows existing right-side widgets in a strip above the feed. |
| Depot | Adds published project versions, file pages, and recent downloads. |
| FoF Best Answer | Provides support filters, best-answer links, and support status. |
| FoF Follow Tags | Adds the My topics view for followed categories. |
| FoF Reactions | Adds the existing reaction picker and counts to the feed. |
| Modern Footer | An alternative to Kobalt's built-in footer. Enable one footer at a time. |
| Stickiest | Kobalt styles Super Sticky discussions with a red border. Stickiest controls sorting. |
| FoF Synopsis | Supplies available post excerpts for the discussion list. |

To reproduce the preview's widget layout, assign **Forum statistics**, **Active members**, and **Online now** to the **right** position in FoF Forum Widgets Core. Kobalt moves them above the feed. The **Top** position is also available. The widget strip uses widgets assigned in the extension.

Move the Shoutbox to **Bottom** in its widget settings if you want discussions to appear higher on the page. Kobalt's height setting applies to the message area in widget positions styled by the theme.

Kobalt builds on Flarum's components and extension points. Check compatibility with your extensions. Styles can conflict when multiple full themes are active.

## Updating

### Update a Composer installation

Let any ongoing package operations finish. Repeat the relevant Composer installation steps using the version you want. On CrazyMax, run `extension sync` after the package update succeeds, then rebuild the cache and restart PHP-FPM.

A normal package update preserves Studio settings. New features may be off by default.

### Update a local ZIP installation

Extract the new ZIP into a separate version directory and point the local Composer repository at that directory and version. Then run Composer. The [ZIP instructions](#install-from-a-zip-archive) use Beta 2 as the example.

Remove an older source directory only after Composer, installed symlinks, and other services have stopped referencing it.

### Switch from a ZIP archive to Packagist

A local Composer repository can take precedence over a published release. Remove the Kobalt repository entry you previously configured before switching.

For a standard installation with the repository configured in the project:

```bash
cd /var/www/flarum
runuser -u www-data -- composer config --unset repositories.kobalt
```

For CrazyMax with the repository configured globally:

```bash
cd /mnt/wdblue/flarum2

docker compose exec -T --user flarum \
  --env COMPOSER_HOME=/data/extensions/composer-home \
  --workdir /opt/flarum flarum \
  composer config --global --unset repositories.kobalt
```

Install the desired published version with Composer and run the completion steps for your setup. If you originally used a different repository name or location, check that configuration first. Remove only the entry for Kobalt.

## Data storage and permissions

| Data | Storage and behavior |
| --- | --- |
| Studio settings | Flarum settings in the database |
| Workspace | Local browser storage, separate for each forum and signed-in account |
| Completed getting-started steps | Local browser storage, separate for each forum and account or guest profile |
| Visit baseline | Local browser storage for the signed-in account |
| Font size and line spacing | Local browser storage, separate for each forum and account or guest profile |

Browser settings are specific to the device and browser profile. Clearing site data removes them. Guest checklist progress remains separate when a visitor signs in.

Banner text, notices, getting-started steps, and project details entered in Studio are public. Keep confidential information out of these fields. Additional API requests use the visitor's existing permissions, including when a card points to protected content.

Kobalt has no database migrations. To switch themes temporarily, disable Kobalt, enable the other theme, and rebuild the cache.

## Frequently asked questions

### Can I keep my existing widgets and extensions enabled?

Kobalt's core features work alongside existing widgets. Configure the widgets and assign their positions in the relevant extension. Disable the previous full theme when switching to Kobalt.

### Why do changes appear only in the Studio preview?

The preview displays draft values. Select **Save Changes**, then reload the forum. After a package update, rebuild the cache and reload PHP-FPM if OPcache still serves older files.

### Why are the workspace, getting-started checklist, or toolbox missing?

Enable the relevant feature under **Comfort**. The workspace requires signing in. Each getting-started step needs a title and valid destination. The toolbox needs a named project and either a matching support discussion link or a Software category rule.

### Why are excerpts or reactions missing from a card?

Kobalt uses post data already available in the feed. Excerpts and reactions depend on the available excerpt or first post and the visitor's permissions.

### Does Kobalt make additional requests?

Enabled features can call your forum's API to load a featured discussion, Depot project data, or visit updates. External images load from their configured URLs. Manually entered content can be displayed without the corresponding data requests.

### How can I investigate slow page loads?

Open **F12 → Network**, reload the home page, and compare timing for the main document, JavaScript, and API requests. If a browser content script repeatedly reports errors, compare the results in a private window with browser extensions disabled.

To measure the Shoutbox's impact, temporarily remove its widget from the layout and repeat the measurement under the same conditions. Compare the measurements before attributing the slowdown to an extension.

## Development

The installation files include compiled JavaScript bundles. To build frontend changes:

```bash
cd js
npm install
npm run build
```

| Directory or file | Contents |
| --- | --- |
| `js/src/` | Forum features and Kobalt Studio |
| `js/dist/` | Compiled JavaScript bundles and source maps |
| `less/` | Forum, Studio, and admin styles |
| `locale/` | German and English interface strings |
| `settings.json` | Studio defaults |
| `src/ForumSettings.php` | Makes theme settings available to the forum frontend |
| `preview/` | Static preview with sample data |

Local checks cover the frontend build, translations, styles, saving and loading Studio settings, and selected functional and browser checks. Test with your own extensions and content on the target system.

## Design credit

The settings in [Modern Footer](https://github.com/huseyinfiliz/modern-footer) inspired Kobalt's footer. Kobalt uses its own implementation and styling.

## License

Kobalt is available under the [MIT License](LICENSE).

**Developed by el-choco.**

## Missing or apparently unchanged discussions

Starting with Beta 1, All Discussions clears active search and discussion filters while retaining the selected sort. Switching categories resets Kobalt's Open/Solved selection.

Stickiest 2.0.0 has a **Show tag stickies in All Discussions** setting. When disabled, tag stickies are intentionally excluded from the main list. Enable this in Stickiest's admin settings if those discussions should also appear there. Super stickies remain at the top with the default sorting supported by Stickiest; this does not itself mean the rows below are frozen.

Also check hidden tags, ignored tags and read permissions. Kobalt respects these restrictions. Latest sorts by the last reply; Newest sorts by creation date. Reload using the discussion list's refresh button. If discussions are still missing, inspect the `/api/discussions` response in the browser's Network panel. A discussion absent from that response was excluded before the theme renders it.

## FoF Synopsis

Kobalt Beta 2 removes its additional excerpt height cap and the compact-list clipping rules. Rich excerpts and tags can wrap without being cropped by the theme. FoF Synopsis still controls the character limit, first/last post selection and mobile visibility. Tag-specific settings can override the global length. Save settings and fully reload the forum after changing them. Ellipses at the configured character limit still come from Synopsis.

Checked against the unmodified FoF Synopsis 2.0.1 excerpt renderer and styles: rich/plain excerpts of 100/200 characters, long excerpts, tags and mobile visibility.


## Subforum view (Beta 3)

Enable the feature under **Kobalt → Subforums** in the admin panel and choose the discussion feed or the forum overview as the default. Members can switch between them on the unfiltered discussion index; this choice lasts until a full page reload. The sidebar's All Discussions link explicitly opens the normal feed.

The overview uses existing **Flarum Tags 2.x**: primary tags become forum rows, with child tags as subforum links. Descriptions, children, native discussion counts, recent topics and secondary tags can be configured separately. Manage the categories and their hierarchy in Flarum's normal Tags admin page. This view belongs to the native index/discussion page; it does not replace a separately configured Tags, Blog or Depot homepage.

Each row can show up to two recently active discussions with avatar, author and date. The normal Tags/Discussions API visibility rules apply. Global stickies from unrelated categories are excluded from the preview; activity sorting is applied within the selection returned by the native API. Counts use native tag counters without summing child counts again.

The hierarchy renders first. Recent topics load when rows become visible, using at most three concurrent requests. A refresh button reloads the overview. Searches, filtered/followed lists, tag pages and pagination keep their normal discussion list. Without enabled Tags, the normal feed remains available.

This feature is off by default after upgrading. Existing Kobalt settings are retained and no new database migrations are required. Clear the forum cache and hard-refresh your browser after installing the update.

The subforum overview respects FoF Blog’s hide-tags setting, including child categories. Labels changed through Linguist do not affect this integration. Wiki pages and existing tags remain unchanged.
