describe("TESTS: Configuration => Subsystem => JCA => Configuration", () => {
  const JCA = "jca",
    address = ["subsystem", JCA],
    DEBUG = "debug",
    CACHED_CONNECTION_MANAGER = "cached-connection-manager",
    ENABLED = "enabled",
    ARCHIVE_VALIDATION = "archive-validation",
    BEAN_VALIDATION = "bean-validation",
    IDS = {
      ccmConfigurationForm: "jca-ccm-form",
      avConfigurationForm: "jca-archive-validation-form",
      bvConfigurationForm: "jca-bean-validation-form",
      configurationItem: "jca-configuration-item",
    };

  const selectTab: (tabName: string) => Cypress.Chainable<Cypress.JQueryWithSelector> = (tabName) =>
    cy.get(`#jca-tab-container a[href="#jca-${tabName}-tab"]`).click();

  let managementEndpoint: string;

  before(() => {
    cy.startWildflyContainer().then((result) => {
      managementEndpoint = result as string;
    });
  });

  after(() => {
    cy.task("stop:containers");
  });

  it("Edit cached connection manager", () => {
    const value = false;
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("ccm");

    cy.editForm(IDS.ccmConfigurationForm);
    cy.flip(IDS.ccmConfigurationForm, DEBUG, value);
    cy.saveForm(IDS.ccmConfigurationForm);
    cy.verifySuccess();
    cy.verifyAttribute(
      managementEndpoint,
      [...address, CACHED_CONNECTION_MANAGER, CACHED_CONNECTION_MANAGER],
      DEBUG,
      !value,
    );
  });

  it("Reset cached connection manager", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("ccm");

    cy.resetForm(IDS.ccmConfigurationForm, managementEndpoint, [
      ...address,
      CACHED_CONNECTION_MANAGER,
      CACHED_CONNECTION_MANAGER,
    ]);
  });

  it("Edit archive validation", () => {
    const value = true;
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("archive-validation");

    cy.editForm(IDS.avConfigurationForm);
    cy.flip(IDS.avConfigurationForm, ENABLED, value);
    cy.saveForm(IDS.avConfigurationForm);
    cy.verifySuccess();
    cy.verifyAttribute(managementEndpoint, [...address, ARCHIVE_VALIDATION, ARCHIVE_VALIDATION], ENABLED, !value);
  });

  it("Reset archive validation", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("archive-validation");

    cy.resetForm(IDS.avConfigurationForm, managementEndpoint, [...address, ARCHIVE_VALIDATION, ARCHIVE_VALIDATION]);
  });

  it("Edit bean validation", () => {
    const value = true;
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("bean-validation");

    cy.editForm(IDS.bvConfigurationForm);
    cy.flip(IDS.bvConfigurationForm, ENABLED, value);
    cy.saveForm(IDS.bvConfigurationForm);
    cy.verifySuccess();
    cy.verifyAttribute(managementEndpoint, [...address, BEAN_VALIDATION, BEAN_VALIDATION], ENABLED, !value);
  });

  it("Reset bean validation", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.configurationItem}`).click();
    selectTab("bean-validation");

    cy.resetForm(IDS.bvConfigurationForm, managementEndpoint, [...address, BEAN_VALIDATION, BEAN_VALIDATION]);
  });
});
