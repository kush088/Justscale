import { getGlobal, getPageData } from '../services/pageData.js';
import { wrap, str } from '../utils/helpers.js';

const publicGlobal = ({ seo, ...rest }) => rest;
export const global = wrap(async (_req, res) => res.json(publicGlobal(await getGlobal())));
export const page = wrap(async (req, res) => {
  const { path = '/', ...query } = req.query;
  res.json(await getPageData(str(path) || '/', query));
});
export { publicGlobal };
