import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';

export const render = (url, state) => renderToString(<StaticRouter location={url}><App initial={state} /></StaticRouter>);
