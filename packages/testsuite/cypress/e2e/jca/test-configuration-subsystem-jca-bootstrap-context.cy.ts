describe("TESTS: Configuration => Subsystem => JCA => Bootstrap Context", () => {
  const JCA = "jca",
    bcAddress = ["subsystem", JCA, "bootstrap-context"],
    BC_CREATE = "bc-create",
    BC_READ = "bc-read",
    BC_DELETE = "bc-delete",
    WORKMANAGER = "workmanager",
    NAME = "name",
    DEFAULT = "default",
    IDS = {
      bcItem: "jca-bootstrap-context-item",
      bcTable: "jca-bootstrap-context-table",
      addBcForm: "jca-bootstrap-context-add",
      bcForm: "jca-bootstrap-context-form",
    };

  let managementEndpoint: string;

  before(() => {
    cy.startWildflyContainer().then((result) => {
      managementEndpoint = result as string;
      for (const bContext of [BC_READ, BC_DELETE]) {
        cy.addAddress(managementEndpoint, [...bcAddress, bContext], {
          [NAME]: bContext,
          [WORKMANAGER]: DEFAULT,
        });
      }
    });
  });

  after(() => {
    cy.task("stop:containers");
  });

  it("Create bootstrap context", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.bcItem}`).click();

    cy.addInTable(IDS.bcTable);
    cy.text(IDS.addBcForm, NAME, BC_CREATE);
    cy.text(IDS.addBcForm, WORKMANAGER, DEFAULT);
    cy.confirmAddResourceWizard();
    cy.verifySuccess();
    cy.verifyAttribute(managementEndpoint, [...bcAddress, BC_CREATE], WORKMANAGER, DEFAULT);
  });

  it("Read bootstrap context", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.bcItem}`).click();

    cy.selectInTable(IDS.bcTable, BC_READ);
    cy.formInput(IDS.bcForm, NAME).should("have.value", BC_READ);
    cy.formInput(IDS.bcForm, WORKMANAGER).should("have.value", DEFAULT);
  });

  it("Delete bootstrap context", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.bcItem}`).click();

    cy.removeFromTable(IDS.bcTable, BC_DELETE);
    cy.verifySuccess();
    cy.validateAddress(managementEndpoint, [...bcAddress, BC_DELETE], false);
  });
});
