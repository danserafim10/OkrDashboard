public with sharing class TargetUpdateHelper {
    
    // Update targets based on standard Salesforce object changes (Lead, Opportunity, Event, Contract)
    public static void updateTargetsByType(String targetType) {
        // Find all targets of this type
        List<Target__c> targetsToUpdate = new List<Target__c>();
        
        for (Target__c target : [SELECT Id, Key_Result__c, Target_Type__c, Target_Value__c 
                                  FROM Target__c 
                                  WHERE Target_Type__c = :targetType]) {
            
            Decimal count = calculateCountForTarget(target);
            target.Completed_Value__c = count;
            targetsToUpdate.add(target);
        }
        
        if (!targetsToUpdate.isEmpty()) {
            update targetsToUpdate;
        }
    }
    
    // Update targets based on custom activity object changes (Survey__c, Review__c, etc.)
    public static void updateTargetsForActivity(String targetType) {
        // Find all targets of this type
        List<Target__c> targetsToUpdate = new List<Target__c>();
        
        for (Target__c target : [SELECT Id, Key_Result__c, Target_Type__c, Target_Value__c 
                                  FROM Target__c 
                                  WHERE Target_Type__c = :targetType]) {
            
            Decimal count = calculateCountForActivity(target);
            target.Completed_Value__c = count;
            targetsToUpdate.add(target);
        }
        
        if (!targetsToUpdate.isEmpty()) {
            update targetsToUpdate;
        }
    }
    
    // Calculate count for standard objects
    private static Decimal calculateCountForTarget(Target__c target) {
        Decimal count = 0;
        
        try {
            switch on target.Target_Type__c {
                when 'LinkedIn Leads' {
                    count = [SELECT COUNT() 
                             FROM Lead 
                             WHERE Target__c = :target.Id];
                }
                when 'Opportunities' {
                    count = [SELECT COUNT() 
                             FROM Opportunity 
                             WHERE Target__c = :target.Id];
                }
                when 'Calls' {
                    count = [SELECT COUNT() 
                             FROM Event 
                             WHERE Target__c = :target.Id];
                }
                when 'Contracts' {
                    count = [SELECT COUNT() 
                             FROM Contract 
                             WHERE Target__c = :target.Id];
                }
            }
        } catch (Exception e) {
            System.debug('Error calculating count: ' + e.getMessage());
        }
        
        return count;
    }
    
    // Calculate count for custom activity objects
    private static Decimal calculateCountForActivity(Target__c target) {
        Decimal count = 0;
        
        try {
            switch on target.Target_Type__c {
                when 'Surveys' {
                    count = [SELECT COUNT() 
                             FROM Survey__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Reviews' {
                    count = [SELECT COUNT() 
                             FROM Review__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Google Reviews' {
                    count = [SELECT COUNT() 
                             FROM Google_Review__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
                when 'Case Studies' {
                    count = [SELECT COUNT() 
                             FROM Case_Study__c 
                             WHERE Related_Key_Result__c = :target.Key_Result__c];
                }
            }
        } catch (Exception e) {
            System.debug('Error calculating activity count: ' + e.getMessage());
        }
        
        return count;
    }
    
    // Update Key Result status based on Target completion
    public static void updateKeyResultStatus(List<Target__c> newTargets, List<Target__c> oldTargets) {
        Set<Id> keyResultIds = new Set<Id>();
        
        // Collect Key Result IDs
        if (newTargets != null) {
            for (Target__c target : newTargets) {
                if (target.Key_Result__c != null) {
                    keyResultIds.add(target.Key_Result__c);
                }
            }
        }
        
        if (oldTargets != null) {
            for (Target__c target : oldTargets) {
                if (target.Key_Result__c != null) {
                    keyResultIds.add(target.Key_Result__c);
                }
            }
        }
        
        if (!keyResultIds.isEmpty()) {
            updateKeyResultStatusByIds(keyResultIds);
        }
    }
    
    private static void updateKeyResultStatusByIds(Set<Id> keyResultIds) {
        List<Key_Result__c> keyResultsToUpdate = new List<Key_Result__c>();
        
        for (Key_Result__c kr : [SELECT Id, Status__c,
                                        (SELECT Id, Target_Value__c, Completed_Value__c 
                                         FROM Targets__r)
                                 FROM Key_Result__c
                                 WHERE Id IN :keyResultIds]) {
            
            Integer totalTargets = kr.Targets__r.size();
            Integer completedTargets = 0;
            
            // Count completed targets
            for (Target__c target : kr.Targets__r) {
                Decimal targetValue = target.Target_Value__c != null ? target.Target_Value__c : 0;
                Decimal completedValue = target.Completed_Value__c != null ? target.Completed_Value__c : 0;
                
                if (completedValue >= targetValue && targetValue > 0) {
                    completedTargets++;
                }
            }
            
            // Determine new status
            String newStatus = kr.Status__c;
            if (totalTargets > 0) {
                if (completedTargets == totalTargets) {
                    newStatus = 'Completed';
                } else if (completedTargets > 0) {
                    newStatus = 'In Progress';
                } else {
                    newStatus = 'Not Started';
                }
                
                // Update if status changed
                if (newStatus != kr.Status__c) {
                    kr.Status__c = newStatus;
                    keyResultsToUpdate.add(kr);
                }
            }
        }
        
        if (!keyResultsToUpdate.isEmpty()) {
            update keyResultsToUpdate;
        }
    }
}
