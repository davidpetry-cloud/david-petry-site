// Forwards the site's old Cloudflare address to its new one, keeping the
// page: david-petry-site.davidpetry.workers.dev/music answers with a
// permanent (301) redirect to www.davidpetry.workers.dev/music.
// Deployed as its own small Worker named "david-petry-site" (see README,
// "The old Cloudflare address"). It reads nothing and stores nothing.
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://www.davidpetry.workers.dev${url.pathname}${url.search}`, 301);
  },
};
