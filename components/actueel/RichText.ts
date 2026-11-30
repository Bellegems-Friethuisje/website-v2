// Renders the editor's structured text. Nothing is ever inserted as HTML.
import { defineComponent, h, type PropType, type VNodeChild } from 'vue'

const TAGS: Record<string, string> = { paragraph: 'p', bulletList: 'ul', orderedList: 'ol', listItem: 'li' }

function renderNode(node: any): VNodeChild {
  if (node.type === 'hardBreak') return h('br')
  if (node.type === 'text') {
    return (node.marks ?? []).reduce((child: VNodeChild, mark: any) => {
      if (mark.type === 'bold') return h('strong', [child])
      if (mark.type === 'italic') return h('em', [child])
      const href: string = mark.attrs?.href ?? ''
      if (mark.type !== 'link' || !/^(https?:|mailto:|tel:|\/(?![/\\])|#)/i.test(href)) return child
      const external = /^https?:/i.test(href)
      return h('a', { href, ...(external && { target: '_blank', rel: 'noopener' }) }, [child])
    }, node.text)
  }
  const tag = TAGS[node.type]
  return tag ? h(tag, (node.content ?? []).map(renderNode)) : null
}

export default defineComponent({
  props: { doc: { type: Object as PropType<any>, default: null } },
  setup: (props) => () => (props.doc ? h('div', { class: 'actueel-rich' }, props.doc.content?.map(renderNode)) : null),
})
