<template>
  <div class="rounded-2xl border border-orange-100 bg-orange-50 p-6">
    <h3 class="text-lg font-extrabold text-gray-900">{{ block.data.title || (isContest ? t('Wedstrijd', 'Concours') : t('Blijf op de hoogte', 'Restez informé')) }}</h3>
    <p v-if="text" class="mt-2 whitespace-pre-line text-sm text-gray-600">{{ text }}</p>

    <p v-if="closed" class="mt-4 text-sm font-semibold text-gray-500">{{ t('Deze wedstrijd is afgelopen.', 'Ce concours est terminé.') }}</p>
    <p v-else-if="done" role="status" class="mt-4 rounded-xl bg-white p-4 text-sm font-semibold text-green-700">
      {{ isContest ? t('Bedankt, je deelname is ontvangen. Veel succes!', 'Merci, votre participation est enregistrée. Bonne chance !') : t('Check je mailbox en bevestig je inschrijving.', 'Consultez votre boîte mail pour confirmer votre inscription.') }}
    </p>
    <form v-else class="mt-4 flex flex-col gap-3" @submit.prevent="submit">
      <p v-if="isContest && block.data.endsAt" class="text-xs text-gray-500">
        {{ t('Deelnemen kan tot', 'Participation possible jusqu’au') }} {{ formatLocal(block.data.endsAt, lang, { dateStyle: 'long', timeStyle: 'short' }) }}
      </p>
      <label v-if="isContest" class="text-sm font-semibold text-gray-700">{{ t('Naam', 'Nom') }}
        <input v-model="form.name" required maxlength="100" autocomplete="name" :class="input" />
      </label>
      <label class="text-sm font-semibold text-gray-700">E-mail
        <input v-model="form.email" type="email" required maxlength="200" autocomplete="email" :class="input" />
      </label>
      <label v-if="isContest" class="text-sm font-semibold text-gray-700">{{ block.data.question || t('Jouw antwoord', 'Votre réponse') }}
        <input v-model="form.answer" required maxlength="500" :class="input" />
      </label>
      <!-- Honeypot: invisible to people, filled in by bots. -->
      <input v-model="form.website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" name="website" />
      <details v-if="isContest && block.data.rules" class="text-sm text-gray-600">
        <summary class="cursor-pointer font-semibold">{{ t('Reglement', 'Règlement') }}</summary>
        <p class="mt-2 whitespace-pre-line">{{ block.data.rules }}</p>
      </details>
      <label class="flex items-start gap-2 text-xs text-gray-600">
        <input v-model="form.consent" type="checkbox" required class="mt-0.5 accent-orange-500" />
        <span>{{ consent }}</span>
      </label>
      <button type="submit" :disabled="busy || preview" class="w-fit rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50">
        {{ busy ? t('Even wachten…', 'Un instant…') : isContest ? t('Doe mee', 'Je participe') : t('Inschrijven', 'S’inscrire') }}
      </button>
      <p v-if="preview" class="text-xs text-gray-400">Dit formulier werkt zodra het bericht online staat.</p>
      <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { brusselsNow, formatLocal, visitorApi, type Block, type Lang } from './types'

const props = defineProps<{ block: Block; postId: string; lang: Lang; preview: boolean }>()
const t = (nl: string, fr: string) => (props.lang === 'fr' ? fr : nl)
const isContest = computed(() => props.block.type === 'contest')
const text = computed(() => (isContest.value ? props.block.data.description : props.block.data.text))
const consent = computed(() =>
  isContest.value
    ? t(
        'Ik ga ermee akkoord dat Bellegems Friethuisje mijn gegevens gebruikt voor deze wedstrijd. Ze worden 90 dagen na het einde gewist.',
        'J’accepte que Bellegems Friethuisje utilise mes données pour ce concours. Elles sont effacées 90 jours après la fin.',
      )
    : t(
        'Ik wil e-mails van Bellegems Friethuisje ontvangen. Uitschrijven kan altijd.',
        'Je souhaite recevoir les e-mails du Bellegems Friethuisje. Désinscription possible à tout moment.',
      ),
)
const input = 'mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-orange-400'

const form = reactive({ name: '', email: '', answer: '', website: '', consent: false })
const busy = ref(false)
const done = ref(false)
const error = ref('')
const closed = ref(false)
onMounted(() => (closed.value = isContest.value && !!props.block.data.endsAt && props.block.data.endsAt < brusselsNow()))

async function submit() {
  busy.value = true
  error.value = ''
  try {
    await visitorApi(isContest.value ? '/contest' : '/newsletter', { ...form, postId: props.postId, blockId: props.block.id, lang: props.lang })
    done.value = true
  } catch (err: any) {
    if (err.status === 410) closed.value = true
    else if (err.status === 429) error.value = t('Te veel pogingen. Probeer later opnieuw.', 'Trop d’essais. Réessayez plus tard.')
    else error.value = t('Versturen is mislukt. Probeer later opnieuw.', 'L’envoi a échoué. Réessayez plus tard.')
  } finally {
    busy.value = false
  }
}
</script>
