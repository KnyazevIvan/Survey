<template>
  <div class="p-8 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Survey Results</h1>
    
    <div v-if="loading" class="text-center">Loading...</div>
    <div v-else-if="error" class="text-red-600 text-center">{{ error }}</div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="survey in surveys" :key="survey.token" class="bg-white p-6 rounded shadow border">
        <div class="flex justify-between items-start mb-4">
          <span :class="['px-2 py-1 rounded text-xs font-bold uppercase', statusColor(survey.status)]">
            {{ survey.status }}
          </span>
          <span class="text-xs text-gray-500">{{ formatDate(survey.createdAt) }}</span>
        </div>
        
        <div class="mb-4">
          <p class="text-sm text-gray-600">Token:</p>
          <p class="font-mono text-xs break-all">{{ survey.token }}</p>
        </div>

        <div v-if="survey.status === 'completed'" class="mt-4 border-t pt-4">
          <h3 class="font-bold mb-2">Answers:</h3>
          <div v-for="(answer, index) in survey.answers" :key="index" class="mb-2">
            <p class="text-sm font-medium">Q{{ index + 1 }}: {{ getQuestion(survey.surveyJson, index) }}</p>
            <p class="text-sm text-gray-700 bg-gray-50 p-1 rounded">{{ formatAnswer(answer) }}</p>
          </div>
          <div class="mt-2 text-xs text-gray-500">
            Completed in: {{ calculateDuration(survey.startedAt, survey.completedAt) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const surveys = ref([])
const loading = ref(true)
const error = ref('')

const fetchSurveys = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const response = await axios.get(`${apiUrl}/api/surveys`)
    surveys.value = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (e) {
    error.value = 'Failed to load surveys'
  } finally {
    loading.value = false
  }
}

const statusColor = (status) => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800'
    case 'started': return 'bg-yellow-100 text-yellow-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

const getQuestion = (json, index) => {
  return json[index]?.question || 'Unknown Question'
}

const formatAnswer = (answer) => {
  if (Array.isArray(answer)) return answer.join(', ')
  return answer
}

const calculateDuration = (start, end) => {
  if (!start || !end) return 'N/A'
  const diff = new Date(end) - new Date(start)
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

onMounted(fetchSurveys)
</script>