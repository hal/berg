describe("TESTS: Configuration => Subsystem => JCA => Tracer", () => {
  const JCA = "jca",
    tAddress = ["subsystem", JCA, "tracer", "tracer"],
    ENABLED = "enabled",
    IDS = {
      tConfigurationForm: "jca-tracer-form",
      tItem: "jca-tracer-item",
      tEmptyForm: "jca-tracer-form-empty",
    };

  let managementEndpoint: string;

  before(() => {
    cy.startWildflyContainer().then((result) => {
      managementEndpoint = result as string;
      cy.removeAddressIfExists(managementEndpoint, tAddress);
    });
  });

  after(() => {
    cy.task("stop:containers");
  });

  it("Create tracer", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.tItem}`).click();

    cy.addSingletonResource(IDS.tEmptyForm);
    cy.verifySuccess();
    cy.validateAddress(managementEndpoint, tAddress, true);
  });

  it("Update tracer", () => {
    const value = false;
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.tItem}`).click();

    cy.editForm(IDS.tConfigurationForm);
    cy.flip(IDS.tConfigurationForm, ENABLED, value);
    cy.saveForm(IDS.tConfigurationForm);
    cy.verifySuccess();
    cy.verifyAttribute(managementEndpoint, tAddress, ENABLED, !value);
  });

  it("Reset tracer", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.tItem}`).click();

    cy.resetForm(IDS.tConfigurationForm, managementEndpoint, tAddress);
  });

  it("Delete tracer", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.tItem}`).click();

    cy.removeSingletonResource(IDS.tConfigurationForm);
    cy.verifySuccess();
    cy.validateAddress(managementEndpoint, tAddress, false);
  });
});
