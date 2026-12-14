describe("TESTS: Configuration => Subsystem => JCA => Thread pools", () => {
  const JCA = "jca",
    wmAddress = ["subsystem", JCA, "workmanager"],
    WM_THREAD_POOL_CREATE = "wm-tp-create",
    WM_THREAD_POOL_READ = "wm-tp-read",
    WM_THREAD_POOL_UPDATE = "wm-tp-update",
    WM_THREAD_POOL_DELETE = "wm-tp-delete",
    ALLOW_CORE_TIMEOUT = "allow-core-timeout",
    NAME = "name",
    MAX_THREADS = "max-threads",
    QUEUE_LENGTH = "queue-length",
    LONG = { fullName: "long-running-threads", shortName: "long running" },
    SHORT = { fullName: "short-running-threads", shortName: "short running" },
    IDS = {
      wmItem: "jca-workmanager-item",
      tpTable: "jca-workmanager-thread-pool-table",
      addTpForm: "thread-pool-add",
      attrForm: "jca-workmanager-thread-pool-attributes-form",
      sizeForm: "jca-workmanager-thread-pool-sizing-form",
    };

  const navigateToThreadPools: (wm: string) => Cypress.Chainable<Cypress.JQueryWithSelector> = (wm) =>
    cy.get("#jca-workmanager-table_wrapper").find(`td:contains("${wm}") ~ td .btn:contains("Thread Pools")`).click();

  const selectTab: (tabName: string) => Cypress.Chainable<Cypress.JQueryWithSelector> = (tabName) =>
    cy.get(`#jca-workmanager-thread-pool-tab-container a[href="#jca-workmanager-thread-pool-${tabName}-tab"]`).click();

  let managementEndpoint: string;

  before(() => {
    cy.startWildflyContainer().then((result) => {
      managementEndpoint = result as string;
      cy.addAddress(managementEndpoint, [...wmAddress, WM_THREAD_POOL_CREATE], {
        [NAME]: WM_THREAD_POOL_CREATE,
      });
      for (const name of [WM_THREAD_POOL_READ, WM_THREAD_POOL_UPDATE, WM_THREAD_POOL_DELETE]) {
        cy.addAddress(managementEndpoint, [...wmAddress, name], {
          [NAME]: name,
        });
        for (const threads of [LONG, SHORT]) {
          cy.addAddress(managementEndpoint, [...wmAddress, name, threads.fullName, name], {
            [MAX_THREADS]: 10,
            [QUEUE_LENGTH]: 5,
          });
        }
      }
    });
  });

  after(() => {
    cy.task("stop:containers");
  });

  it("Create thread pools", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();
    navigateToThreadPools(WM_THREAD_POOL_CREATE);

    for (const threads of [LONG, SHORT]) {
      cy.addInTable(IDS.tpTable);
      if (threads === LONG) {
        // select becomes disabled when a single value remains
        cy.selectInDropdownMenu(IDS.addTpForm, "type", threads.shortName);
      }
      cy.text(IDS.addTpForm, MAX_THREADS, 10);
      cy.text(IDS.addTpForm, QUEUE_LENGTH, 5);
      cy.confirmAddResourceWizard();
      cy.verifySuccess();
    }

    for (const threads of [LONG, SHORT]) {
      cy.verifyAttribute(
        managementEndpoint,
        [...wmAddress, WM_THREAD_POOL_CREATE, threads.fullName, WM_THREAD_POOL_CREATE],
        MAX_THREADS,
        10,
      );
      cy.verifyAttribute(
        managementEndpoint,
        [...wmAddress, WM_THREAD_POOL_CREATE, threads.fullName, WM_THREAD_POOL_CREATE],
        QUEUE_LENGTH,
        5,
      );
    }
  });

  it("Read thread pools", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();
    navigateToThreadPools(WM_THREAD_POOL_READ);

    for (const threads of [LONG, SHORT]) {
      cy.selectInTable(IDS.tpTable, threads.shortName);
      selectTab("attributes");
      cy.formInput(IDS.attrForm, NAME).should("have.value", WM_THREAD_POOL_READ);
    }
  });

  it("Update thread pools", () => {
    const value = false;
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();
    navigateToThreadPools(WM_THREAD_POOL_UPDATE);

    cy.selectInTable(IDS.tpTable, LONG.shortName);
    selectTab("attributes");

    cy.editForm(IDS.attrForm);
    cy.flip(IDS.attrForm, ALLOW_CORE_TIMEOUT, value);
    cy.saveForm(IDS.attrForm);
    cy.verifySuccess();
    cy.verifyAttribute(
      managementEndpoint,
      [...wmAddress, WM_THREAD_POOL_UPDATE, LONG.fullName, WM_THREAD_POOL_UPDATE],
      ALLOW_CORE_TIMEOUT,
      !value,
    );

    cy.selectInTable(IDS.tpTable, SHORT.shortName);
    selectTab("sizing");

    cy.editForm(IDS.sizeForm);
    cy.text(IDS.sizeForm, MAX_THREADS, 111);
    cy.saveForm(IDS.sizeForm);
    cy.verifySuccess();
    cy.verifyAttribute(
      managementEndpoint,
      [...wmAddress, WM_THREAD_POOL_UPDATE, SHORT.fullName, WM_THREAD_POOL_UPDATE],
      MAX_THREADS,
      111,
    );
  });

  it("Delete thread pools", () => {
    cy.navigateTo(managementEndpoint, JCA);
    cy.get(`#${IDS.wmItem}`).click();
    navigateToThreadPools(WM_THREAD_POOL_DELETE);

    for (const threads of [LONG, SHORT]) {
      cy.removeFromTable(IDS.tpTable, threads.shortName);
      cy.validateAddress(
        managementEndpoint,
        [...wmAddress, WM_THREAD_POOL_DELETE, threads.fullName, WM_THREAD_POOL_DELETE],
        false,
      );
    }
  });
});
