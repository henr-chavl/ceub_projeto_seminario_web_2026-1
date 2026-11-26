import { mount } from 'cypress/react18';
import '../../src/styles/theme.css';
import 'cypress-axe';
import './commands';

Cypress.Commands.add('mount', mount);
