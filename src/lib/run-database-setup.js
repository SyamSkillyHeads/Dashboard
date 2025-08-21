// Simple script to run database setup
const { organizeDatabase } = require('./organize-database');

console.log('🚀 Starting database setup...');
console.log('This will:');
console.log('1. Clean up test data');
console.log('2. Create proper tutor structure');
console.log('3. Create proper student structure');
console.log('4. Create comprehensive analytics');
console.log('5. Verify everything works');

organizeDatabase()
    .then(() => {
        console.log('\n🎉 Database setup completed successfully!');
        console.log('✅ Tutor document created');
        console.log('✅ Student documents created');
        console.log('✅ Analytics data created');
        console.log('\nNow you can:');
        console.log('1. Navigate to /tutor/analytics to view the dashboard');
        console.log('2. Check that all data is displayed correctly');
        console.log('3. Verify no more "undefined" errors');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Database setup failed:', error);
        console.error('Error details:', error.message);
        console.error('Stack trace:', error.stack);
        process.exit(1);
    });
