import BoardScreen from './components/BoardScreen.js';

const { createApp } = Vue;

const App = {
  name: 'App',
  components: { BoardScreen },
  template: `<BoardScreen />`,
};

createApp(App).mount('#app');
