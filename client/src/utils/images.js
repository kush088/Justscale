export function imageProps(url, sizes = '100vw') {
  if (!url) return {};
  if (/-w1600\.webp$/.test(url)) {
    return { src: url, sizes, srcSet: [480, 960, 1600].map((w) => `${url.replace('-w1600', `-w${w}`)} ${w}w`).join(', ') };
  }
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    const at = (w) => url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${w}/`);
    return { src: at(960), sizes, srcSet: [480, 960, 1600].map((w) => `${at(w)} ${w}w`).join(', ') };
  }
  return { src: url };
}
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
