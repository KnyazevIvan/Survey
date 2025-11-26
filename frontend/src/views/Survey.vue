<template>
  <div class="p-8 max-w-3xl mx-auto">
    <div v-if="loading" class="text-center">Loading...</div>
    <div v-else-if="error" class="text-red-600 text-center">{{ error }}</div>
    <div v-else-if="completed" class="text-center">
      <h2 class="text-2xl font-bold text-green-600">Survey Completed!</h2>
      <p class="mt-2">Thank you for your time.</p>
    </div>
    <div v-else>
      <div class="flex justify-between items-center mb-6 sticky top-0 bg-white p-4 shadow-sm z-10">
        <h1 class="text-xl font-bold">Candidate Survey</h1>
        <div :class="['font-mono text-lg font-bold', timeLeft < 300 ? 'text-red-600' : 'text-gray-700']">
          Time Left: {{ formatTime(timeLeft) }}
        </div>
      </div>

      <form @submit.prevent="submitSurvey">
        <div v-for="(q, index) in surveyData" :key="index" class="mb-8 p-6 bg-white rounded shadow">
          <h3 class="text-lg font-medium mb-4">{{ index + 1 }}. {{ q.question }}</h3>
          
          <div v-if="q.type === 'single'" class="space-y-2">
            <div v-for="opt in q.options" :key="opt" class="flex items-center">
              <input 
                type="radio" 
                :name="'q'+index" 
                :value="opt" 
                v-model="answers[index]"
                class="mr-2"
                required
              >
              <label>{{ opt }}</label>
            </div>
          </div>

          <div v-else-if="q.type === 'multiple'" class="space-y-2">
            <div v-for="opt in q.options" :key="opt" class="flex items-center">
              <input 
                type="checkbox" 
                :value="opt" 
                v-model="answers[index]"
                class="mr-2"
              >
              <label>{{ opt }}</label>
            </div>
          </div>

          <div v-else-if="q.type === 'text'">
            <textarea 
              v-model="answers[index]" 
              class="w-full p-2 border rounded"
              rows="3"
              required
            ></textarea>
          </div>
        </div>

        <button 
          type="submit" 
          class="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700"
          :disabled="submitting"
        >
          {{ submitting ? 'Submitting...' : 'Submit Answers' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const token = route.params.token

const loading = ref(true)
const error = ref('')
const completed = ref(false)
const submitting = ref(false)
const surveyData = ref([])
const answers = ref({})
const timeLeft = ref(0)
let timerInterval

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

const fetchSurvey = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const response = await axios.get(`${apiUrl}/api/test/${token}`)
    surveyData.value = response.data.surveyJson
    
    // Initialize answers
    surveyData.value.forEach((q, idx) => {
      if (q.type === 'multiple') answers.value[idx] = []
      else answers.value[idx] = ''
    })

    // Calculate time left
    const startedAt = new Date(response.data.startedAt).getTime()
    const timeLimitMs = response.data.timeLimitMinutes * 60 * 1000
    const now = new Date().getTime()
    const elapsed = now - startedAt
    timeLeft.value = Math.max(0, (timeLimitMs - elapsed) / 1000)

    startTimer()
  } catch (e) {
    error.value = e.response?.data?.error || 'Failed to load survey'
  } finally {
    loading.value = false
  }
}

const startTimer = () => {
  if (timeLeft.value <= 0) {
    error.value = 'Time limit exceeded'
    return
  }

  timerInterval = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--
    } else {
      clearInterval(timerInterval)
      error.value = 'Time limit exceeded'
    }
  }, 1000)
}

const submitSurvey = async () => {
  if (submitting.value || completed.value) return
  clearInterval(timerInterval)
  submitting.value = true

  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    await axios.post(`${apiUrl}/api/submit/${token}`, {
      answers: answers.value
    })
    completed.value = true
  } catch (e) {
    error.value = 'Submission failed: ' + (e.response?.data?.error || e.message)
  } finally {
    submitting.value = false
  }
}

onMounted(fetchSurvey)
onUnmounted(() => clearInterval(timerInterval))
</script>