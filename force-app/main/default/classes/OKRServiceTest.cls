@isTest
private class OKRServiceTest {
    
    @TestSetup
    static void setupTestData() {
        // Create test user
        User testUser = [SELECT Id FROM User WHERE IsActive = true LIMIT 1];
        
        // Create Objective
        Objective__c obj = new Objective__c(
            Name = 'Test Objective Q1',
            Objective_Owner__c = testUser.Id,
            Objective_Year__c = '2023',
            Objective_Quarter__c = 'Q1',
            Status__c = 'In Progress'
        );
        insert obj;
        
        // Create Key Results with different types
        List<Key_Result__c> keyResults = new List<Key_Result__c>{
            new Key_Result__c(
                Name = 'LinkedIn Leads KR',
                Objective__c = obj.Id,
                Target_Value__c = 50,
                Completed_Value__c = 0,
                KR_Type__c = 'Web Lead',
                Specific_Type__c = 'LinkedIn Leads'
            ),
            new Key_Result__c(
                Name = 'Opportunities KR',
                Objective__c = obj.Id,
                Target_Value__c = 100,
                Completed_Value__c = 0,
                KR_Type__c = 'Opportunity',
                Specific_Type__c = 'Opportunities'
            ),
            new Key_Result__c(
                Name = 'Calls KR',
                Objective__c = obj.Id,
                Target_Value__c = 150,
                Completed_Value__c = 0,
                KR_Type__c = 'Call',
                Specific_Type__c = 'Calls'
            ),
            new Key_Result__c(
                Name = 'Surveys KR',
                Objective__c = obj.Id,
                Target_Value__c = 100,
                Completed_Value__c = 0,
                KR_Type__c = 'Survey',
                Specific_Type__c = 'Surveys'
            ),
            new Key_Result__c(
                Name = 'Reviews KR',
                Objective__c = obj.Id,
                Target_Value__c = 100,
                Completed_Value__c = 0,
                KR_Type__c = 'Review',
                Specific_Type__c = 'Reviews'
            )
        };
        insert keyResults;
        
        // Create test activities
        
        // Create Leads with Web source
        List<Lead> leads = new List<Lead>();
        for (Integer i = 0; i < 5; i++) {
            leads.add(new Lead(
                FirstName = 'Test',
                LastName = 'Lead ' + i,
                Company = 'Test Company',
                LeadSource = 'Web',
                OwnerId = testUser.Id
            ));
        }
        insert leads;
        
        // Create Closed Won Opportunities
        List<Opportunity> opps = new List<Opportunity>();
        for (Integer i = 0; i < 3; i++) {
            opps.add(new Opportunity(
                Name = 'Test Opportunity ' + i,
                StageName = 'Closed Won',
                CloseDate = Date.today(),
                OwnerId = testUser.Id
            ));
        }
        insert opps;
        
        // Create Tasks with Call subtype
        List<Task> tasks = new List<Task>();
        for (Integer i = 0; i < 7; i++) {
            tasks.add(new Task(
                Subject = 'Test Call ' + i,
                TaskSubtype = 'Call',
                OwnerId = testUser.Id,
                Status = 'Completed'
            ));
        }
        insert tasks;
        
        // Create Surveys
        List<Survey__c> surveys = new List<Survey__c>();
        for (Integer i = 0; i < 10; i++) {
            surveys.add(new Survey__c(
                Name = 'Test Survey ' + i,
                Related_Key_Result__c = keyResults[3].Id
            ));
        }
        insert surveys;
        
        // Create Reviews
        List<Review__c> reviews = new List<Review__c>();
        for (Integer i = 0; i < 8; i++) {
            reviews.add(new Review__c(
                Name = 'Test Review ' + i,
                Related_Key_Result__c = keyResults[4].Id
            ));
        }
        insert reviews;
    }
    
    @isTest
    static void testGetObjectivesWithProgress_Success() {
        // Get test user
        User testUser = [SELECT Id FROM User WHERE IsActive = true LIMIT 1];
        
        Test.startTest();
        List<OKRService.ObjectiveWrapper> results = OKRService.getObjectivesWithProgress(testUser.Id, '2023');
        Test.stopTest();
        
        // Assertions
        System.assertNotEquals(null, results, 'Results should not be null');
        System.assertEquals(1, results.size(), 'Should return 1 objective');
        
        OKRService.ObjectiveWrapper objWrapper = results[0];
        System.assertEquals('Test Objective Q1', objWrapper.Name, 'Objective name should match');
        System.assertNotEquals(null, objWrapper.KRListr, 'Key Results list should not be null');
        System.assertEquals(5, objWrapper.KRListr.size(), 'Should have 5 Key Results');
        
        // Check targets list - progress is now tracked at Target level
        for (OKRService.KeyResultWrapper kr : objWrapper.KRListr) {
            System.assertNotEquals(null, kr.Targets, 'Targets list should not be null');
            // Note: Progress calculations now happen at Target level, not Key Result level
        }
    }
    
    @isTest
    static void testGetObjectivesWithProgress_NoData() {
        // Get test user
        User testUser = [SELECT Id FROM User WHERE IsActive = true LIMIT 1];
        
        Test.startTest();
        List<OKRService.ObjectiveWrapper> results = OKRService.getObjectivesWithProgress(testUser.Id, '2024');
        Test.stopTest();
        
        // Should return empty list for year with no data
        System.assertNotEquals(null, results, 'Results should not be null');
        System.assertEquals(0, results.size(), 'Should return 0 objectives for 2024');
    }
    
    @isTest
    static void testGetObjectivesWithProgress_DifferentUser() {
        // Create a different user scenario
        User testUser = [SELECT Id FROM User WHERE IsActive = true AND Id != :UserInfo.getUserId() LIMIT 1];
        
        Test.startTest();
        List<OKRService.ObjectiveWrapper> results = OKRService.getObjectivesWithProgress(testUser.Id, '2025');
        Test.stopTest();
        
        // Should return empty list for user with no objectives
        System.assertNotEquals(null, results, 'Results should not be null');
        System.assertEquals(0, results.size(), 'Should return 0 objectives for different user');
    }
    
    @isTest
    static void testCalculateProgress_WithNoActivities() {
        // Create objective with KR but no activities
        User testUser = [SELECT Id FROM User WHERE IsActive = true LIMIT 1];
        
        Objective__c obj = new Objective__c(
            Name = 'Test Objective No Activities',
            Objective_Owner__c = testUser.Id,
            Objective_Year__c = '2025',
            Objective_Quarter__c = 'Q2',
            Status__c = 'In Progress'
        );
        insert obj;
        
        Key_Result__c kr = new Key_Result__c(
            Name = 'Empty KR',
            Objective__c = obj.Id,
            Target_Value__c = 50,
            Completed_Value__c = 0,
            KR_Type__c = 'Contract',
            Specific_Type__c = 'Contracts'
        );
        insert kr;
        
        Test.startTest();
        List<OKRService.ObjectiveWrapper> results = OKRService.getObjectivesWithProgress(testUser.Id, '2025');
        Test.stopTest();
        
        System.assertEquals(1, results.size(), 'Should return 1 objective');
        System.assertEquals(0, results[0].KRListr[0].Targets.size(), 'Should have 0 targets for this key result');
    }
}