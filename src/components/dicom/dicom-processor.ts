/**
 * DICOM Processor Component
 * 
 * This component handles DICOM file processing including:
 * - DICOM file parsing and metadata extraction
 * - Private tag detection and highlighting
 * - DICOM anonymization (redacting private tags)
 * - Tag categorization and display
 * 
 * The component uses dicom-parser to extract metadata from DICOM files
 * and identifies potentially sensitive private tags that should be anonymized.
 * 
 * @module components/dicom/dicom-processor
 */

import { defineComponent, ref, computed } from 'vue'
import * as dicomParser from 'dicom-parser'
import dicomTags from '@/assets/data/dicomTags.json'
import privateTags from '@/assets/data/dicomPrivateTags.json'

interface DicomElement {
  length: number
  items?: any[]
}

interface DicomDataSet {
  elements: Record<string, DicomElement>
  string(tag: string): string | undefined
}

export default defineComponent({
  name: 'DicomProcessor',
  setup() {
    const dicomFile = ref<File | null>(null)
    const dicomSummary = ref<Record<string, string> | null>(null)
    const anonymizedData = ref<Record<string, string> | null>(null)
    const anonymizedSummary = ref<Record<string, string> | null>(null)
    const isLoading = ref(false)
    const dicomDictionary: Record<string, string> = dicomTags
    const privateTagsList: string[] = privateTags
    const showPrivateHighlights = ref(false)

    const handleFileUpload = (event: Event): void => {
      const input = event.target as HTMLInputElement
      if (input.files?.length) {
        dicomFile.value = input.files[0]
      }
    }

    const startProcessing = async (): Promise<void> => {
      if (!dicomFile.value) return
      isLoading.value = true
      try {
        dicomSummary.value = await parseDICOMFile(dicomFile.value)
        showPrivateHighlights.value = false // Reset highlighting on new file
      } catch (error) {
        console.error('Error processing DICOM file:', error)
        dicomSummary.value = { Error: 'Failed to process DICOM file.' }
      } finally {
        isLoading.value = false
      }
    }

    const parseDICOMFile = (file: File): Promise<Record<string, string>> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const byteArray = new Uint8Array(e.target?.result as ArrayBuffer)
            const dataSet = dicomParser.parseDicom(byteArray) as DicomDataSet
            const summary = Object.entries(dataSet.elements).reduce(
              (acc, [tag, element]) => {
                const formattedTag = `(${tag.substring(1, 5)},${tag.substring(5, 9)})`
                const tagName = dicomDictionary[formattedTag] || formattedTag
                let tagValue = ''
                if (element.length < 128 && !element.items) {
                  tagValue = dataSet.string(tag) || 'Not Available'
                }
                if (tagValue) acc[tagName] = tagValue
                return acc
              },
              {} as Record<string, string>
            )
            resolve(summary)
          } catch (error) {
            reject(`Error parsing DICOM file: ${error}`)
          }
        }
        reader.onerror = () => {
          reject('Could not read the file.')
        }
        reader.readAsArrayBuffer(file)
      })
    }

    const anonymizeDICOM = (): void => {
      if (!dicomSummary.value) return
      anonymizedData.value = { ...dicomSummary.value }
      Object.keys(anonymizedData.value).forEach((key) => {
        if (isPrivateTag(key)) {
          anonymizedData.value![key] = 'REDACTED'
        }
      })
      anonymizedSummary.value = anonymizedData.value
      showPrivateHighlights.value = false
      console.log('Anonymized DICOM prepared.')
    }

    const downloadAnonymized = (): void => {
      anonymizeDICOM()
      if (!anonymizedData.value) {
        console.error('No anonymized data to download.')
        return
      }
      const dicomContent = JSON.stringify(anonymizedData.value, null, 2)
      const blob = new Blob([dicomContent], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'anonymized-dicom.dcm')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    const viewRecommendations = (): void => {
      showPrivateHighlights.value = !showPrivateHighlights.value
      if (showPrivateHighlights.value) {
        console.log('Private tags will be highlighted.')
        Object.keys(dicomSummary.value || {}).forEach((key) => {
          if (isPrivateTag(key)) {
            console.log('Recommendation for:', key)
          }
        })
      } else {
        console.log('Recommendations are not shown.')
      }
    }

    const isPrivateTag = (tag: string): boolean => {
      return (
        privateTagsList.includes(tag) ||
        Object.entries(dicomDictionary).some(([code, name]) => {
          return (name === tag || code === tag) && privateTagsList.includes(code)
        })
      )
    }

    const privateTagStyle = computed(() => ({
      backgroundColor: '#ffdddd',
      color: 'black',
      border: '1px solid #ffaaaa',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1), 0 6px 20px rgba(0, 0, 0, 0.1)'
    }))

    return {
      dicomFile,
      dicomSummary,
      anonymizedData,
      anonymizedSummary,
      isLoading,
      dicomDictionary,
      privateTagsList,
      showPrivateHighlights,
      handleFileUpload,
      startProcessing,
      parseDICOMFile,
      anonymizeDICOM,
      downloadAnonymized,
      viewRecommendations,
      isPrivateTag,
      privateTagStyle
    }
  }
})
