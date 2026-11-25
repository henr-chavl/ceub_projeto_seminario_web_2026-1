import { mount } from 'cypress/react18';
import 'materialize-css/dist/css/materialize.min.css';
import '../../src/styles/theme.css';
import 'cypress-axe';
import './commands';

Cypress.Commands.add('mount', mount);
