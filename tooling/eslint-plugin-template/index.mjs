import noUserCopyLiterals from './rules/no-user-copy-literals.mjs';

export default {
    meta: {
        name: 'eslint-plugin-template'
    },
    rules: {
        'no-user-copy-literals': noUserCopyLiterals
    }
};
