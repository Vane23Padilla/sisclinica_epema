"use client"

import { useState, useEffect } from "react"
import type { MedicalForm, CreateMedicalFormData } from "../../domain/entities/MedicalForm"
import type { MedicalFormService } from "../../application/services/MedicalFormService"
import { Container } from "../../infrastructure/di/Container"

export const useMedicalForms = (pacienteId?: string) => {
  const [forms, setForms] = useState<MedicalForm[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const medicalFormService = Container.getInstance().get<MedicalFormService>("MedicalFormService")

  const loadPatientForms = async (patientId: string) => {
    try {
      setLoading(true)
      setError(null)
      const formsData = await medicalFormService.getPatientForms(patientId)
      setForms(formsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar formularios")
    } finally {
      setLoading(false)
    }
  }

  const createForm = async (data: CreateMedicalFormData): Promise<MedicalForm | null> => {
    try {
      setError(null)
      const newForm = await medicalFormService.createForm(data)
      setForms((prev) => [...prev, newForm])
      return newForm
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear formulario")
      return null
    }
  }

  useEffect(() => {
    if (pacienteId) {
      loadPatientForms(pacienteId)
    }
  }, [pacienteId])

  return {
    forms,
    loading,
    error,
    createForm,
    loadPatientForms,
  }
}
