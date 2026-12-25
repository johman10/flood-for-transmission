import { mount } from 'svelte';
import './style/colors.css';
import './style/reset.css';
import './style/fonts.css';
import App from '~components/App';

mount(App, {
  target: document.body,
});
