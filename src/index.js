'use strict';
module.exports = {
  ...require('./kyc/kycValidator'),
  ...require('./aml/amlRuleEngine'),
  nlp: require('./chatbot/nlp'),
  ...require('./chatbot/assistant'),
  ...require('./integration/coreBankingAdapter'),
  referenceData: require('./config/reference-data'),
};
