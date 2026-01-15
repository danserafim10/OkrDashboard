import { LightningElement, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getObjectivesWithProgress from '@salesforce/apex/OKRService.getObjectivesWithProgress';
import getAllUsers from '@salesforce/apex/OKRService.getAllUsers';
import Id from '@salesforce/user/Id';
import LOCALE from '@salesforce/i18n/locale';

// Objective__c field imports
import OBJ_NAME_FIELD from '@salesforce/schema/Objective__c.Name';
import OBJ_OWNER_FIELD from '@salesforce/schema/Objective__c.Objective_Owner__c';
import OBJ_YEAR_FIELD from '@salesforce/schema/Objective__c.Objective_Year__c';
import OBJ_QUARTER_FIELD from '@salesforce/schema/Objective__c.Objective_Quarter__c';
import OBJ_STATUS_FIELD from '@salesforce/schema/Objective__c.Status__c';

// Key_Result__c field imports
import KR_OBJECTIVE_FIELD from '@salesforce/schema/Key_Result__c.Objective__c';
import KR_NAME_FIELD from '@salesforce/schema/Key_Result__c.Name';
import KR_QUARTER_FIELD from '@salesforce/schema/Key_Result__c.Quarter__c';
import KR_STATUS_FIELD from '@salesforce/schema/Key_Result__c.Status__c';

// Target__c field imports
import TARGET_KR_FIELD from '@salesforce/schema/Target__c.Key_Result__c';
import TARGET_NAME_FIELD from '@salesforce/schema/Target__c.Name';
import TARGET_VALUE_FIELD from '@salesforce/schema/Target__c.Target_Value__c';
import TARGET_TYPE_FIELD from '@salesforce/schema/Target__c.Target_Type__c';

// Survey__c field imports
import SURVEY_NAME_FIELD from '@salesforce/schema/Survey__c.Name';
import SURVEY_KR_FIELD from '@salesforce/schema/Survey__c.Related_Key_Result__c';

// Review__c field imports
import REVIEW_NAME_FIELD from '@salesforce/schema/Review__c.Name';
import REVIEW_KR_FIELD from '@salesforce/schema/Review__c.Related_Key_Result__c';

// Google_Review__c field imports
import GOOGLE_REVIEW_NAME_FIELD from '@salesforce/schema/Google_Review__c.Name';
import GOOGLE_REVIEW_KR_FIELD from '@salesforce/schema/Google_Review__c.Related_Key_Result__c';

// Case_Study__c field imports
import CASE_STUDY_NAME_FIELD from '@salesforce/schema/Case_Study__c.Name';
import CASE_STUDY_KR_FIELD from '@salesforce/schema/Case_Study__c.Related_Key_Result__c';

export default class OkrDashboard extends LightningElement {
    // Translation object based on user locale
    translations = {
        en_US: {
            SelectYear: 'Select Year',
            SelectUser: 'Select User',
            User: 'User',
            Year: 'Year',
            NewAction: 'New action',
            Objective: 'Objective',
            KeyResult: 'Key Result',
            Survey: 'Survey',
            Review: 'Review',
            GoogleReview: 'Google Review',
            CaseStudy: 'Case Study',
            NewObjective: 'New Objective',
            NewKeyResult: 'New Key Result',
            NewSurvey: 'New Survey',
            NewReview: 'New Review',
            NewGoogleReview: 'New Google Review',
            NewCaseStudy: 'New Case Study',
            Success: 'Success',
            Error: 'Error',
            ObjectiveCreatedSuccess: 'Objective {0} created successfully!',
            KeyResultCreatedSuccess: 'Key Result {0} created successfully!',
            ActivityCreatedSuccess: '{0} created successfully!',
            ErrorProcessingData: 'Error processing data: {0}',
            NoObjectivesFound: 'No objectives found for the selected filters.',
            QuarterObjective: 'Quarter Objective',
            Close: 'Close',
            KeyResultTooltip: 'Key Result'
        },
        es_MX: {
            SelectYear: 'Seleccionar Año',
            SelectUser: 'Seleccionar Usuario',
            User: 'Usuario',
            Year: 'Año',
            NewAction: 'Nueva acción',
            Objective: 'Objetivo',
            KeyResult: 'Resultado Clave',
            Survey: 'Encuesta',
            Review: 'Revisión',
            GoogleReview: 'Reseña de Google',
            CaseStudy: 'Caso de Estudio',
            NewObjective: 'Nuevo Objetivo',
            NewKeyResult: 'Nuevo Resultado Clave',
            NewSurvey: 'Nueva Encuesta',
            NewReview: 'Nueva Revisión',
            NewGoogleReview: 'Nueva Reseña de Google',
            NewCaseStudy: 'Nuevo Caso de Estudio',
            Success: 'Éxito',
            Error: 'Error',
            ObjectiveCreatedSuccess: 'Objetivo {0} creado exitosamente!',
            KeyResultCreatedSuccess: 'Resultado Clave {0} creado exitosamente!',
            ActivityCreatedSuccess: '{0} creado exitosamente!',
            ErrorProcessingData: 'Error al procesar datos: {0}',
            NoObjectivesFound: 'No se encontraron objetivos para los filtros seleccionados.',
            QuarterObjective: 'Objetivo Trimestral',
            Close: 'Cerrar',
            KeyResultTooltip: 'Resultado Clave'
        },
        fr: {
            SelectYear: 'Sélectionner l\'année',
            SelectUser: 'Sélectionner l\'utilisateur',
            User: 'Utilisateur',
            Year: 'Année',
            NewAction: 'Nouvelle action',
            Objective: 'Objectif',
            KeyResult: 'Résultat Clé',
            Survey: 'Enquête',
            Review: 'Révision',
            GoogleReview: 'Avis Google',
            CaseStudy: 'Étude de Cas',
            NewObjective: 'Nouvel Objectif',
            NewKeyResult: 'Nouveau Résultat Clé',
            NewSurvey: 'Nouvelle Enquête',
            NewReview: 'Nouvelle Révision',
            NewGoogleReview: 'Nouvel Avis Google',
            NewCaseStudy: 'Nouvelle Étude de Cas',
            Success: 'Succès',
            Error: 'Erreur',
            ObjectiveCreatedSuccess: 'Objectif {0} créé avec succès!',
            KeyResultCreatedSuccess: 'Résultat Clé {0} créé avec succès!',
            ActivityCreatedSuccess: '{0} créé avec succès!',
            ErrorProcessingData: 'Erreur de traitement des données: {0}',
            NoObjectivesFound: 'Aucun objectif trouvé pour les filtres sélectionnés.',
            QuarterObjective: 'Objectif Trimestriel',
            Close: 'Fermer',
            KeyResultTooltip: 'Résultat Clé'
        },
        de: {
            SelectYear: 'Jahr auswählen',
            SelectUser: 'Benutzer auswählen',
            User: 'Benutzer',
            Year: 'Jahr',
            NewAction: 'Neue Aktion',
            Objective: 'Ziel',
            KeyResult: 'Schlüsselergebnis',
            Survey: 'Umfrage',
            Review: 'Überprüfung',
            GoogleReview: 'Google-Bewertung',
            CaseStudy: 'Fallstudie',
            NewObjective: 'Neues Ziel',
            NewKeyResult: 'Neues Schlüsselergebnis',
            NewSurvey: 'Neue Umfrage',
            NewReview: 'Neue Überprüfung',
            NewGoogleReview: 'Neue Google-Bewertung',
            NewCaseStudy: 'Neue Fallstudie',
            Success: 'Erfolg',
            Error: 'Fehler',
            ObjectiveCreatedSuccess: 'Ziel {0} erfolgreich erstellt!',
            KeyResultCreatedSuccess: 'Schlüsselergebnis {0} erfolgreich erstellt!',
            ActivityCreatedSuccess: '{0} erfolgreich erstellt!',
            ErrorProcessingData: 'Fehler bei der Datenverarbeitung: {0}',
            NoObjectivesFound: 'Keine Ziele für die ausgewählten Filter gefunden.',
            QuarterObjective: 'Quartalsziel',
            Close: 'Schließen',
            KeyResultTooltip: 'Schlüsselergebnis'
        }
    };

    // Get current user locale and return appropriate translations
    get label() {
        const userLocale = LOCALE;
        // Try exact match first (e.g., es_MX), then fallback to language code (es), then English
        return this.translations[userLocale] || 
               this.translations[userLocale.split('_')[0]] || 
               this.translations.en_US;
    }

    // Current user and year - reactive properties for wire
    userId = Id;
    currentYear = new Date().getFullYear();
    year = String(new Date().getFullYear());
    selectedUserName = '';
    
    // User options for picklist
    userOptions = [];
    
    // Drag and drop state
    draggedIndex = null;
    draggedId = null;
    
    // Drag and drop state
    draggedIndex = null;
    draggedId = null;
    
    // Get selected user name for display
    get displayUserName() {
        if (this.selectedUserName) {
            return this.selectedUserName;
        }
        const selectedUser = this.userOptions.find(user => user.value === this.userId);
        return selectedUser ? selectedUser.label : 'Loading...';
    }
    
    // Generate year options: current year - 2 to current year + 5
    get yearOptions() {
        const options = [];
        for (let i = -2; i <= 5; i++) {
            const yearValue = this.currentYear + i;
            options.push({
                label: String(yearValue),
                value: String(yearValue)
            });
        }
        return options;
    }
    
    // Wire to get all active users
    @wire(getAllUsers)
    wiredUsers({ error, data }) {
        if (data) {
            this.userOptions = data;
            // Set initial user name
            const currentUser = data.find(user => user.value === this.userId);
            if (currentUser) {
                this.selectedUserName = currentUser.label;
            }
        } else if (error) {
            this.showToast('Error', 'Error loading users', 'error');
        }
    }
    
    // Modal visibility flags
    isObjectiveModalOpen = false;
    isKeyResultModalOpen = false;
    isTargetModalOpen = false;
    isSurveyModalOpen = false;
    isReviewModalOpen = false;
    isGoogleReviewModalOpen = false;
    isCaseStudyModalOpen = false;

    // Activity modal dynamic properties
    activityObjectApiName = '';
    activityTitle = '';

    // Field definitions for forms
    objectiveFields = [OBJ_NAME_FIELD, OBJ_OWNER_FIELD, OBJ_YEAR_FIELD];
    krFields = [KR_OBJECTIVE_FIELD, KR_NAME_FIELD, KR_QUARTER_FIELD, KR_STATUS_FIELD];
    targetFields = [TARGET_KR_FIELD, TARGET_NAME_FIELD, TARGET_VALUE_FIELD, TARGET_TYPE_FIELD];
    
    // Activity fields - dynamically return based on object type
    get activityFields() {
        switch (this.activityObjectApiName) {
            case 'Survey__c':
                return [SURVEY_NAME_FIELD, SURVEY_KR_FIELD];
            case 'Review__c':
                return [REVIEW_NAME_FIELD, REVIEW_KR_FIELD];
            case 'Google_Review__c':
                return [GOOGLE_REVIEW_NAME_FIELD, GOOGLE_REVIEW_KR_FIELD];
            case 'Case_Study__c':
                return [CASE_STUDY_NAME_FIELD, CASE_STUDY_KR_FIELD];
            default:
                return [SURVEY_NAME_FIELD, SURVEY_KR_FIELD];
        }
    }

    // Wire result to store for refresh
    wiredObjectivesResult;
    @track objectives = [];
    error;
    isLoading = true;
    
    // Check if objectives exist
    get hasObjectives() {
        return this.objectives && this.objectives.length > 0;
    }
    
    // Check if Key Result button should be disabled (need at least one objective to create KR)
    get disableKeyResult() {
        return !this.hasObjectives;
    }

    // Wire Apex method to get objectives with progress
    @wire(getObjectivesWithProgress, { userId: '$userId', year: '$year' })
    wiredObjectives(result) {
        this.wiredObjectivesResult = result;
        this.isLoading = true;
        
        if (result.data) {
            try {
                console.log('Raw Apex data:', JSON.stringify(result.data));
                // Map the Apex response to match the template structure
                this.objectives = result.data.map(obj => ({
                    Id: obj.Id,
                    Name: obj.Name,
                    KRListr: (obj.KRListr || []).map(kr => ({
                        Id: kr.Id,
                        Name: kr.Name,
                        Quarter: kr.Quarter,
                        Status: kr.Status,
                        Targets: kr.Targets || []
                    }))
                }));
                console.log('Mapped objectives:', JSON.stringify(this.objectives));
                this.error = undefined;
            } catch (e) {
                this.error = e.message;
                this.objectives = [];
                this.showToast(this.label.Error, this.label.ErrorProcessingData.replace('{0}', e.message), 'error');
            } finally {
                this.isLoading = false;
            }
        } else if (result.error) {
            this.error = result.error;
            this.objectives = [];
            this.isLoading = false;
            
            // Show specific error message
            let errorMessage = 'Unknown error occurred';
            if (result.error.body) {
                if (result.error.body.message) {
                    errorMessage = result.error.body.message;
                } else if (result.error.body.pageErrors && result.error.body.pageErrors.length > 0) {
                    errorMessage = result.error.body.pageErrors[0].message;
                }
            } else if (result.error.message) {
                errorMessage = result.error.message;
            }
            
            this.showToast('Error Loading Data', errorMessage, 'error');
        }
    }

    // Helper to reset all modal flags
    resetModalFlags() {
        this.isObjectiveModalOpen = false;
        this.isKeyResultModalOpen = false;
        this.isTargetModalOpen = false;
        this.isSurveyModalOpen = false;
        this.isReviewModalOpen = false;
        this.isGoogleReviewModalOpen = false;
        this.isCaseStudyModalOpen = false;
    }

    // Handle menu selection from action menu
    handleMenuSelect(event) {
        const selectedValue = event.detail.value;

        // Reset all flags first
        this.resetModalFlags();

        // Set the appropriate flag based on the menu item selected
        switch (selectedValue) {
            case 'New_Objective':
                this.isObjectiveModalOpen = true;
                break;
            case 'New_Key_Result':
                // Validate that objectives exist before allowing KR creation
                if (!this.hasObjectives) {
                    this.showToast('No Objectives Found', 'Please create an Objective first before adding Key Results.', 'warning');
                    return;
                }
                this.isKeyResultModalOpen = true;
                break;
            case 'New_Target':
                // Validate that objectives exist before allowing Target creation
                if (!this.hasObjectives) {
                    this.showToast('No Objectives Found', 'Please create an Objective and Key Result first before adding Targets.', 'warning');
                    return;
                }
                this.isTargetModalOpen = true;
                break;
            case 'New_Survey':
                this.activityObjectApiName = 'Survey__c';
                this.activityTitle = this.label.NewSurvey;
                this.isSurveyModalOpen = true;
                break;
            case 'New_Review':
                this.activityObjectApiName = 'Review__c';
                this.activityTitle = this.label.NewReview;
                this.isReviewModalOpen = true;
                break;
            case 'New_Google_Review':
                this.activityObjectApiName = 'Google_Review__c';
                this.activityTitle = this.label.NewGoogleReview;
                this.isGoogleReviewModalOpen = true;
                break;
            case 'New_Case_Study':
                this.activityObjectApiName = 'Case_Study__c';
                this.activityTitle = this.label.NewCaseStudy;
                this.isCaseStudyModalOpen = true;
                break;
        }
    }

    // Close modal handler
    closeModal() {
        this.resetModalFlags();
    }

    // Success handlers for each modal type
    handleObjectiveSuccess(event) {
        this.showToast(this.label.Success, this.label.ObjectiveCreatedSuccess, 'success');
        this.closeModal();
        // Refresh the objectives list
        return refreshApex(this.wiredObjectivesResult);
    }

    handleKeyResultSuccess(event) {
        this.showToast(this.label.Success, this.label.KeyResultCreatedSuccess, 'success');
        this.closeModal();
        // Refresh the objectives list
        return refreshApex(this.wiredObjectivesResult);
    }

    handleTargetSuccess(event) {
        this.showToast(this.label.Success, 'Target created successfully', 'success');
        this.closeModal();
        // Refresh the objectives list
        return refreshApex(this.wiredObjectivesResult);
    }

    handleActivitySuccess(event) {
        const message = this.label.ActivityCreatedSuccess.replace('{0}', this.activityTitle);
        this.showToast(this.label.Success, message, 'success');
        this.closeModal();
        // Refresh the objectives list
        return refreshApex(this.wiredObjectivesResult);
    }

    // Handle year change from combobox
    handleYearChange(event) {
        this.year = event.detail.value;
        this.isLoading = true;
        // The @wire will automatically re-run with the new year value
    }
    
    // Handle user change from combobox
    handleUserChange(event) {
        this.userId = event.detail.value;
        this.isLoading = true;
        // Update selected user name
        const selectedUser = this.userOptions.find(user => user.value === this.userId);
        if (selectedUser) {
            this.selectedUserName = selectedUser.label;
        }
        // The @wire will automatically re-run with the new userId value
    }

    // Helper method to show toast notifications
    showToast(title, message, variant) {
        const toastEvent = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(toastEvent);
    }

    // Drag and Drop handlers for Objectives
    handleDragStart(event) {
        this.draggedIndex = parseInt(event.currentTarget.dataset.index);
        this.draggedId = event.currentTarget.dataset.id;
        event.currentTarget.style.opacity = '0.4';
    }

    handleDragOver(event) {
        event.preventDefault();
        return false;
    }

    handleDrop(event) {
        event.stopPropagation();
        event.preventDefault();
        
        const dropIndex = parseInt(event.currentTarget.dataset.index);
        
        if (this.draggedIndex !== dropIndex) {
            // Reorder objectives array
            const newObjectives = [...this.objectives];
            const draggedItem = newObjectives[this.draggedIndex];
            
            // Remove from old position
            newObjectives.splice(this.draggedIndex, 1);
            // Insert at new position
            newObjectives.splice(dropIndex, 0, draggedItem);
            
            this.objectives = newObjectives;
        }
        
        return false;
    }

    handleDragEnd(event) {
        event.currentTarget.style.opacity = '1';
        this.draggedIndex = null;
        this.draggedId = null;
    }

    // Drag and Drop handlers for Key Results
    handleKRDragStart(event) {
        event.stopPropagation(); // Prevent objective drag
        this.draggedKRIndex = parseInt(event.currentTarget.dataset.krIndex);
        this.draggedKRId = event.currentTarget.dataset.krId;
        this.draggedKRObjectiveId = event.currentTarget.dataset.objId;
        event.currentTarget.style.opacity = '0.4';
    }

    handleKRDragOver(event) {
        event.stopPropagation();
        event.preventDefault();
        return false;
    }

    handleKRDrop(event) {
        event.stopPropagation();
        event.preventDefault();
        
        const dropKRIndex = parseInt(event.currentTarget.dataset.krIndex);
        const dropObjectiveId = event.currentTarget.dataset.objId;
        
        // Only reorder if within the same objective
        if (this.draggedKRObjectiveId === dropObjectiveId && this.draggedKRIndex !== dropKRIndex) {
            // Find the objective
            const objIndex = this.objectives.findIndex(obj => obj.Id === dropObjectiveId);
            if (objIndex !== -1) {
                const newObjectives = [...this.objectives];
                const krList = [...newObjectives[objIndex].KRListr];
                const draggedKR = krList[this.draggedKRIndex];
                
                // Remove from old position
                krList.splice(this.draggedKRIndex, 1);
                // Insert at new position
                krList.splice(dropKRIndex, 0, draggedKR);
                
                // Update the objective
                newObjectives[objIndex] = {
                    ...newObjectives[objIndex],
                    KRListr: krList
                };
                
                this.objectives = newObjectives;
            }
        }
        
        return false;
    }

    handleKRDragEnd(event) {
        event.stopPropagation();
        event.currentTarget.style.opacity = '1';
        this.draggedKRIndex = null;
        this.draggedKRId = null;
        this.draggedKRObjectiveId = null;
    }

    // Drag and Drop handlers for Targets
    handleTargetDragStart(event) {
        event.stopPropagation();
        this.draggedTargetIndex = parseInt(event.currentTarget.dataset.targetIndex);
        this.draggedTargetId = event.currentTarget.dataset.targetId;
        this.draggedTargetKRId = event.currentTarget.dataset.krId;
        event.currentTarget.style.opacity = '0.4';
    }

    handleTargetDragOver(event) {
        event.stopPropagation();
        event.preventDefault();
        return false;
    }

    handleTargetDrop(event) {
        event.stopPropagation();
        event.preventDefault();
        
        const dropTargetIndex = parseInt(event.currentTarget.dataset.targetIndex);
        const dropKRId = event.currentTarget.dataset.krId;
        
        // Only reorder if within the same Key Result
        if (this.draggedTargetKRId === dropKRId && this.draggedTargetIndex !== dropTargetIndex) {
            // Find the objective and key result
            let objIndex = -1;
            let krIndex = -1;
            
            for (let i = 0; i < this.objectives.length; i++) {
                krIndex = this.objectives[i].KRListr.findIndex(kr => kr.Id === dropKRId);
                if (krIndex !== -1) {
                    objIndex = i;
                    break;
                }
            }
            
            if (objIndex !== -1 && krIndex !== -1) {
                const newObjectives = [...this.objectives];
                const targetList = [...newObjectives[objIndex].KRListr[krIndex].Targets];
                const draggedTarget = targetList[this.draggedTargetIndex];
                
                // Remove from old position
                targetList.splice(this.draggedTargetIndex, 1);
                // Insert at new position
                targetList.splice(dropTargetIndex, 0, draggedTarget);
                
                // Update the key result
                newObjectives[objIndex].KRListr[krIndex] = {
                    ...newObjectives[objIndex].KRListr[krIndex],
                    Targets: targetList
                };
                
                this.objectives = newObjectives;
            }
        }
        
        return false;
    }

    handleTargetDragEnd(event) {
        event.stopPropagation();
        event.currentTarget.style.opacity = '1';
        this.draggedTargetIndex = null;
        this.draggedTargetId = null;
        this.draggedTargetKRId = null;
    }
}