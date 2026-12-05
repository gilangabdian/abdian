export function formatGithubLinks(container: HTMLElement) {
  if (!container) return;

  const links = container.querySelectorAll("a");
  links.forEach((link) => {
    if (link.dataset.githubFormatted === "true") return;

    try {
      const url = new URL(link.href);
      if (url.hostname === "github.com") {
        const pathSegments = url.pathname.split("/").filter(Boolean);

        const isProfile = pathSegments.length === 1;
        const isRepo = pathSegments.length === 2;
        const hasCustomIcon = url.hash && url.hash.startsWith("#icon-");

        // We want to handle github.com/username (Profile)
        // OR github.com/username/repo only if it has a custom icon requested
        if (isProfile || ((isProfile || isRepo) && hasCustomIcon)) {
          const username = pathSegments[0];
          const repo = pathSegments.length === 2 ? pathSegments[1] : null;

          // If it's a repo link, we show the repo name, otherwise the username
          const linkText = repo ? repo : username;

          let avatarUrl = `https://avatars.githubusercontent.com/${username}`;
          let isCustomIcon = false;

          // Check if user provided a custom icon hash (e.g. #icon-typescript)
          if (url.hash && url.hash.startsWith("#icon-")) {
            const iconParam = url.hash.replace("#icon-", "");
            let prefix = "skill-icons"; // default prefix for beautiful tech logos
            let name = iconParam;

            if (iconParam.includes(":")) {
              const parts = iconParam.split(":");
              prefix = parts[0];
              name = parts[1];
            }

            avatarUrl = `https://api.iconify.design/${prefix}/${name}.svg`;
            isCustomIcon = true;
          }

          // Styling is centralized in globals.css via [data-github-formatted="true"] (DRY)
          link.dataset.githubFormatted = "true";
          link.className = "";

          link.innerHTML = `
            <img
              src="${avatarUrl}"
              alt="${linkText}"
              data-github-custom-icon="${isCustomIcon ? "true" : "false"}"
              referrerpolicy="no-referrer"
              crossorigin="anonymous"
              loading="lazy"
            />
            <span>${linkText}</span>
          `;

          // Remove the hash from the actual href so the browser doesn't try to scroll to a non-existent element when clicked
          if (url.hash) {
            const cleanUrl = new URL(link.href);
            cleanUrl.hash = "";
            link.href = cleanUrl.toString();
          }
        }
      }
    } catch (e) {
      console.error(e);
      // Invalid URL, safely ignore
    }
  });
}
