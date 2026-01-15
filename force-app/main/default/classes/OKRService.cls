public with sharing class OKRService {
    
    /**
     * Retrieves all active users for the user picklist
     */
    @AuraEnabled(cacheable=true)
    public static List<UserOption> getAllUsers() {
        List<UserOption> userList = new List<UserOption>();
        
        for (User u : [SELECT Id, Name FROM User WHERE IsActive = true ORDER BY Name LIMIT 200]) {
            UserOption option = new UserOption();
            option.label = u.Name;
            option.value = u.Id;
            userList.add(option);
        }
        
        return userList;
    }
    
    /**
     * Retrieves Objectives and Key Results for a specific user and year
     * Calculates progress based on related activities and categorization logic
     */
    @AuraEnabled(cacheable=true)
    public static List<ObjectiveWrapper> getObjectivesWithProgress(Id userId, String year) {
        List<ObjectiveWrapper> result = new List<ObjectiveWrapper>();
        
        try {
            // Query Objectives with related Key Results and Targets
            List<Objective__c> objectives = [
                SELECT Id, Name,
                       Objective_Owner__c, Objective_Year__c,
                       (SELECT Id, Name, Quarter__c, Status__c,
                               (SELECT Id, Name, Key_Result__c, Target_Value__c, Completed_Value__c, Target_Type__c
                                FROM Targets__r
                                ORDER BY CreatedDate)
                        FROM Key_Results__r
                        ORDER BY CreatedDate)
                FROM Objective__c
                WHERE Objective_Owner__c = :userId 
                AND Objective_Year__c = :year
                ORDER BY CreatedDate
            ];
            
            // For each objective, process Key Results and Targets
            for (Objective__c obj : objectives) {
                ObjectiveWrapper wrapper = new ObjectiveWrapper();
                wrapper.Id = obj.Id;
                wrapper.Name = obj.Name;
                wrapper.KRListr = new List<KeyResultWrapper>();
                
                // Process each Key Result
                for (Key_Result__c kr : obj.Key_Results__r) {
                    KeyResultWrapper krWrapper = new KeyResultWrapper();
                    krWrapper.Id = kr.Id;
                    krWrapper.Name = kr.Name;
                    krWrapper.Quarter = kr.Quarter__c != null ? kr.Quarter__c : 'Q1';
                    krWrapper.Status = kr.Status__c != null ? kr.Status__c : 'In Progress';
                    krWrapper.Targets = new List<TargetWrapper>();
                    
                    // Process each Target
                    Integer totalTargets = 0;
                    Integer completedTargets = 0;
                    
                    for (Target__c target : kr.Targets__r) {
                        TargetWrapper targetWrapper = new TargetWrapper();
                        targetWrapper.Id = target.Id;
                        targetWrapper.Name = target.Name;
                        targetWrapper.TargetValue = target.Target_Value__c != null ? target.Target_Value__c : 0;
                        targetWrapper.CompletedValue = calculateTargetProgress(target, userId);
                        targetWrapper.ProgressDisplay = String.valueOf(targetWrapper.CompletedValue.intValue()) + ' / ' + String.valueOf(targetWrapper.TargetValue.intValue());
                        targetWrapper.TargetType = target.Target_Type__c;
                        
                        krWrapper.Targets.add(targetWrapper);
                        
                        // Track completion status
                        totalTargets++;
                        if (targetWrapper.CompletedValue >= targetWrapper.TargetValue && targetWrapper.TargetValue > 0) {
                            completedTargets++;
                        }
                    }
                    
                    // Auto-update status if all targets are completed
                    if (totalTargets > 0 && completedTargets == totalTargets) {
                        krWrapper.Status = 'Completed';
                    } else if (completedTargets > 0) {
                        krWrapper.Status = 'In Progress';
                    } else if (kr.Status__c != null) {
                        // Keep original status if no targets or no progress
                        krWrapper.Status = kr.Status__c;
                    } else if (totalTargets == 0) {
                        krWrapper.Status = 'Not Started';
                    }
                    
                    wrapper.KRListr.add(krWrapper);
                }
                
                result.add(wrapper);
            }
            
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving OKR data: ' + e.getMessage());
        }
        
        return result;
    }
    
    /**
     * Calculate progress for a Target based on its type
     * Counts activities related to the parent Key Result based on Target Type
     */
    private static Decimal calculateTargetProgress(Target__c target, Id ownerId) {
        Decimal count = 0;
        
        // Use Target_Type__c to determine which activity to count
        if (String.isBlank(target.Target_Type__c)) {
            return target.Completed_Value__c != null ? target.Completed_Value__c : 0;
        }
        
        try {
            switch on target.Target_Type__c {
                when 'LinkedIn Leads' {
                    // Count Leads with LeadSource = 'Web' for the owner
                    count = [SELECT COUNT() 
                             FROM Lead 
                             WHERE LeadSource = 'Web' 
                             AND OwnerId = :ownerId];
                }
                when 'Opportunities' {
                    // Count Closed Won Opportunities for the owner
                    count = [SELECT COUNT() 
                             FROM Opportunity 
                             WHERE StageName = 'Closed Won' 
                             AND OwnerId = :ownerId];
                }
                when 'Calls' {
                    // Count Events for the owner
                    // Note: Event object doesn't support custom lookup fields
                    // Using manual Completed_Value__c instead
                    count = target.Completed_Value__c != null ? target.Completed_Value__c : 0;
                }
                when 'Contracts' {
                    // Count Contracts for the owner
                    count = [SELECT COUNT() 
                             FROM Contract 
                             WHERE OwnerId = :ownerId];
                }
                when 'Surveys' {
                    // Count Survey__c records linked to parent Key Result
                    count = [SELECT COUNT() 
                             FROM Survey__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Reviews' {
                    // Count Review__c records linked to parent Key Result
                    count = [SELECT COUNT() 
                             FROM Review__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Google Reviews' {
                    // Count Google_Review__c records linked to parent Key Result
                    count = [SELECT COUNT() 
                             FROM Google_Review__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Case Studies' {
                    // Count Case_Study__c records linked to parent Key Result
                    count = [SELECT COUNT() 
                             FROM Case_Study__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Custom' {
                    // Use manually entered Completed_Value__c
                    count = target.Completed_Value__c != null ? target.Completed_Value__c : 0;
                }
                when else {
                    // Unknown type, return 0
                    count = 0;
                }
            }
        } catch (Exception e) {
            System.debug('Error calculating progress for Target: ' + target.Id + ' KR: ' + target.Key_Result__c + ' - ' + e.getMessage());
            count = 0;
        }
        
        return count;
    }
    
    /**
     * Wrapper classes for LWC consumption
     * Matches the structure expected by okrDashboard.html
     */
    public class ObjectiveWrapper {
        @AuraEnabled public Id Id { get; set; }
        @AuraEnabled public String Name { get; set; }
        @AuraEnabled public List<KeyResultWrapper> KRListr { get; set; }
    }
    
    public class KeyResultWrapper {
        @AuraEnabled public Id Id { get; set; }
        @AuraEnabled public String Name { get; set; }
        @AuraEnabled public String Quarter { get; set; }
        @AuraEnabled public String Status { get; set; }
        @AuraEnabled public List<TargetWrapper> Targets { get; set; }
    }
    
    public class TargetWrapper {
        @AuraEnabled public Id Id { get; set; }
        @AuraEnabled public String Name { get; set; }
        @AuraEnabled public Decimal TargetValue { get; set; }
        @AuraEnabled public Decimal CompletedValue { get; set; }
        @AuraEnabled public String ProgressDisplay { get; set; }
        @AuraEnabled public String TargetType { get; set; }
    }
    
    public class UserOption {
        @AuraEnabled public String label { get; set; }
        @AuraEnabled public String value { get; set; }
    }
}