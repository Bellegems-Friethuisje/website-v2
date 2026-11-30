// A render function, because `<component :is="'script'" v-html>` renders an empty
// tag on the server.
import { defineComponent, h, type PropType } from 'vue'

// Backslash + "u003c": still "<" to a JSON parser, but it cannot close the script
// tag, so post text can never turn into markup.
const ESCAPED_LT = String.fromCharCode(92) + 'u003c'

export default defineComponent({
  props: { data: { type: Object as PropType<object>, required: true } },
  setup: (props) => () =>
    h('script', { type: 'application/ld+json', innerHTML: JSON.stringify(props.data).replaceAll('<', ESCAPED_LT) }),
})
