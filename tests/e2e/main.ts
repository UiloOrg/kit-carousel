import { createApp, defineComponent, h } from 'vue';

import BasicDemo from '../../examples/BasicDemo.vue';
import PeekDemo from '../../examples/PeekDemo.vue';
import SlotDemo from '../../examples/SlotDemo.vue';
import VerticalDemo from '../../examples/VerticalDemo.vue';

import CoverageDemo from './CoverageDemo.vue';

const App = defineComponent({
  setup() {
    return () =>
      h('main', { class: 'e2e-page' }, [
        h('section', { id: 'basic' }, [h(BasicDemo)]),
        h('section', { id: 'vertical' }, [h(VerticalDemo)]),
        h('section', { id: 'slot' }, [h(SlotDemo)]),
        h('section', { id: 'peek' }, [h(PeekDemo)]),
        h('section', { id: 'coverage' }, [h(CoverageDemo)]),
      ]);
  },
});

createApp(App).mount('#app');
