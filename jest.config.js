const { jestConfig } = require('@salesforce/sfdx-lwc-jest/config');

module.exports = {
    ...jestConfig,
    moduleNameMapper: {
        ...jestConfig.moduleNameMapper,
        // Not yet part of the sfdx-lwc-jest stubs
        '^lightning/emptyState$': '<rootDir>/jest-mocks/lightning/emptyState/emptyState'
    },
    modulePathIgnorePatterns: ['<rootDir>/.localdevserver']
};
