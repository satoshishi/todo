import BoardScreen from './components/BoardScreen.js';

const { createApp } = window.Vue;

const App = {
  name: 'App',
  components: { BoardScreen },
  template: `<BoardScreen />`,
};

createApp(App).mount('#app');
