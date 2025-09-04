export const LM_TAB_LINKS = [
    { label: 'Company Management', path: '/companies/overview' },
    { label: 'Location Management', path: '/locations/overview' },
    { label: 'Location Loyalty', path: '/loyalty/overview' },
    { label: 'Location Size', path: '/location-size/overview' },
    { label: 'PAX Management', path: '/pax' },
    {
        label: 'Configuration',
        path: '/configuration',
        tabs: [
            { label: 'Countries', path: '/configuration/countries' },
            { label: 'Cities', path: '/configuration/cities' },
            { label: 'Transit Locations/Terminals', path: '/configuration/transit-locations' },
            { label: 'Avolta Operations', path: '/configuration/operations' },
            { label: 'Branch Management', path: '/configuration/branch' },
            { label: 'BackOffice Management', path: '/configuration/back-office' }
        ]
    },
    { label: 'Self Service Reporting', path: '/self-service' },
    { label: 'Location Layout', path: '/location-layout/overview' },
    { label: 'Organic Growth', path: '/organic-growth/overview' }
];