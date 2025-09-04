module.exports = {
    preset: 'jest-preset-angular',
    setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
    globalSetup: 'jest-preset-angular/global-setup',
    moduleDirectories: ['node_modules', '<rootDir>'],
    testPathIgnorePatterns: [
        'node_modules',
        'test-config'
    ],
    transformIgnorePatterns: [],
    globals: {
        'ts-jest': {
            tsConfig: 'tsconfig.spec.json',
            diagnostics: true,
            stringifyContentPathRegex: '\\.html$',
            astTransformers: ['jest-preset-angular/InlineHtmlStripStylesTransformer']
        }
    },
    moduleNameMapper: {
        'app/(.*)': '<rootDir>/src/app/$1' 
    },
    testEnvironment: '<rootDir>/src/test-utils/fix-jest-environment-jsdom.ts',
};