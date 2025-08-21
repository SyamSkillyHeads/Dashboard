// Simple test script to run the seeding function
const { seedTutorAnalytics } = require('./seed-tutor-analytics');

console.log('🧪 Testing tutor analytics seeding...');

seedTutorAnalytics()
    .then(() => {
        console.log('✅ Seeding completed successfully!');
    })
    .catch((error) => {
        console.error('❌ Seeding failed:', error);
        console.error('Error details:', error.message);
        console.error('Stack trace:', error.stack);
    });
