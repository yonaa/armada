import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DEMO_USER, ROLE_OPTIONS, type RoleId } from '../model/session.model'

export const useSessionStore = defineStore('session', () => {
  const role = ref<RoleId>('pimpinan')
  const userName = ref(DEMO_USER.name)
  const homeDepotId = ref(DEMO_USER.homeDepotId)

  const roleOption = computed(() => ROLE_OPTIONS.find((option) => option.id === role.value)!)
  const isOperator = computed(() => role.value === 'operator')

  function setRole(nextRole: RoleId) {
    role.value = nextRole
  }

  return { role, userName, homeDepotId, roleOption, isOperator, setRole }
})
