describe("TESTS: Configuration => Subsystem => JCA => Work manager", () => {
  const JCA = "jca",
    wmAddress = ["subsystem", JCA, "workmanager"],
    WM_CREATE = "wm-create",
    WM_DELETE = "wm-delete",
    NAME = "name",
    IDS = {
      wmItem: "jca-workmanager-item",
      wmTable: "jca-workmanager-table",
      addWmForm: "jca-workmanager-add",
    };

  let managementEndpoint: string;

  before(() => {
    cy.startWildflyContainer().then((result) => {
      managementEndpoint = result as string;
      cy.addAddress(managementEndpoint, [...wmAddress, WM_DELETE], {
        [NAME]: WM_DELETE,
      });
    });
  });

  after(() => {
    cy.task("stop:containers");
  });

  it("Create work manager", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();

    cy.addInTable(IDS.wmTable);
    cy.text(IDS.addWmForm, NAME, WM_CREATE);
    cy.confirmAddResourceWizard();
    cy.verifySuccess();
    cy.validateAddress(managementEndpoint, [...wmAddress, WM_CREATE], true);
  });

  it("Delete work manager", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();

    cy.removeFromTable(IDS.wmTable, WM_DELETE);
    cy.verifySuccess();
    cy.validateAddress(managementEndpoint, [...wmAddress, WM_DELETE], false);
  });
});
