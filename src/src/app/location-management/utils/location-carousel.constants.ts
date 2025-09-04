import { ICarouselItem } from './location-carousel.model';

export const PARSING_IN_PROGRESS_DIALOG_HEIGHT = '375px';
export const PARSING_IN_PROGRESS_DIALOG_WIDTH = '470px';

export const COMPANY_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Didn\'t find what you were looking for?',
        content:
            'Keep in mind that you can sort and filter the data by using the searching and selecting bars situated below the column names in the grid.'
    },
    {
        header: 'Properly managing companies',
        content:
            'If you want to select, view or edit a company, there are available buttons for each action, in front of every registration. Selecting will mark a company for export, whereas view & edit buttons will display info about that specific company.'
    },
    {
        header: 'Fields history',
        content:
            'Some fields on a SUBMITTED company form have a history timeline. Now, you will be able to see all the changes that were made, through the history button in front of every history field which is marked accordingly.'
    },
    {
        header: 'Editing a company',
        content:
            'The fields on the form are designed to represent the data type needed for each specific information: dropdowns, dates, text, numbers. Hovering the info button on the left of the field name will display information regarding the purpose of the respective field.'
    },
    {
        header: 'Completion Percentage',
        content:
            'Along with the save buttons on the form, there is also an Item Completion indicator that will be calculated by the application. As you fill & save the data fields, the bar will grow towards 100%, changing color to green.'
    }
];

export const LOCATION_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Didn\'t find what you were looking for?',
        content:
            'Keep in mind that you can sort and filter the data by using the searching and selecting bars situated below the column names in the grid.'
    },
    {
        header: 'Properly managing locations',
        content:
            'If you want to select, view or edit a location, there are available buttons for each action, in front of every registration. Selecting will mark a location for export, whereas view & edit buttons will display info about that specific location.'
    },
    {
        header: 'Fields history',
        content:
            'Some fields on a SUBMITTED location form have a history timeline. Now, you will be able to see all the changes that were made through the history button in front of every field which is marked accordingly.'
    },
    {
        header: 'Editing a location',
        content:
            'The fields on the form are designed to represent the data type needed for each specific information: dropdowns, dates, text, numbers. Hovering over the info button on the left of the field name will display information regarding the purpose of the respective field.'
    },
    {
        header: 'Completion Percentage',
        content:
            'Along with the save buttons on the form, there is also an Item Completion indicator that will be calculated by the application. As you fill & save the data fields, the bar will grow towards 100%, changing color to green.'
    }
];

export const LOCATION_SIZE_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Interactive KPIs',
        content:
            'On the right side are displayed six tiles showing the number of items in each status. These are, from left to right: Total Active Locations, Total Active m2, Total Active m2 FOH, Total Active m2 BOH and Locations Without m2.'
    },
    {
        header: 'Add Location Size through Template',
        content: 'You can bulk add locations size by clicking the "Import for mass update" button from the main page.'
    },
    {
        header: 'Editing Location Size Data',
        content:
            'When you click on de edit button, the screen will split and on the right part of the page you will be able to add/edit information regarding the size of the location. For reference, the unit square meters is used.'
    },
    {
        header: 'Saving Modifications',
        content:
            'After saving all the changes, the total square meters will be automatically calculated and saved. Also, a reason for the change will be required.'
    },
    {
        header: 'Bulk Uploading',
        content:
            'After clicking "Import for mass update" button, a new window will be displayed. Here you need to choose the Cluster, Company and Period regarding the locations you want to upload.'
    }
];

export const PAX_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Main PAX Page',
        content:
            'After accessing the PAX Management page, you will be sent to the first tab Pax Overview. Here you must choose the cluster, country and the companies that you want to include in the report.'
    },
    {
        header: 'Uploading PAX',
        content:
            'You can add new pax information by clicking the "Upload PAX Data" button. After you will press the button, a new window will be displayed.'
    },
    {
        header: 'PAX Configurations',
        content:
            'The PAX Configurations tab allows you to set, create and update aggregation rules, depending on what you need. There are three configuration levels: Country, Company and Operation.'
    },
    {
        header: 'Configuration on country level',
        content: 'For country as configuration level, you first have to select the cluster and the country you need.'
    },
    {
        header: 'Setting a configuration',
        content:
            'After choosing a version, in the right part of the page you will see a grid with all the terminals in the country. Here you can choose what terminals are going to be included in the aggregation.'
    }
];

export const CONFIGURATION_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Specific export',
        content:
            'Selecting specific rows in the gird will result in only those rows being fetched if exporting is performed. If nothing is selected, everything is exported.'
    },
    {
        header: 'Responsive table',
        content:
            'The grid\'s size can be modified from the page size dropdown next to the paginator at the bottom of the screen. This feature is useful when visualizing large datasets of configurable entities.'
    },
    {
        header: 'Reorderable columns',
        content:
            'If one or more columns are of rich interest for any specific reason, they can be brought next to one another by dragging and dropping a column next to the other one.'
    },
    {
        header: 'Working with filters',
        content:
            'Applying a filter or a sorting on any of the table columns will result in visualizing the 1st page of the new filtered dataset, regardless of the previous page number.'
    },
    {
        header: 'Edit & View Pages',
        content:
            'Whenever a single entity such as a country or a city is edited or visualized it will be displayed in a new page. Clicking back will display the grid once again.'
    }
];

export const LAYOUT_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Archived Layouts',
        content:
            'Keep in mind that the details of an archived layout cannot be edited. Once archived, this action is irreversible and cannot be undone.'
    },
    {
        header: 'Marking For Deletion',
        content:
            'A file which is marked for deletion will be stored for an additional 30 days, after which it will be deleted. Always make sure the files are selected and marked accordingly.'
    },
    {
        header: 'Uploading Files',
        content:
            'When it comes to uploading a file, only PDF, DWG and CAD files are accepted. Files can also be previewed before downloading them if necessary.'
    },
    {
        header: 'Found An Odd File?',
        content:
            'If a specific file is selected, its details can be visualized from the list or thumbnail view modes in the row level menu. However, when checking the file content, preview and download features might be more useful.'
    },
    {
        header: 'Approve, Then Archive',
        content:
            'Do not forget to approve a layout before archiving, as this action is not available for an archived layout. When archiving a layout, a new current layout is opened in place.'
    }
];

export const ORGANIC_GROWTH_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Didn\'t find what you were looking for?',
        content:
            'Keep in mind that you can sort and filter the data by using the searching and selecting bars situated below the column names in the grid.'
    },
    {
        header: 'Period Selection',
        content:
            'Selecting a period enables you to easily access Organic Growth shop information for the specific Month and Year of your choice.'
    },
    {
        header: 'Review Scope Status',
        content:
            'When you click the Review button, you`ll gain access to a comprehensive dialogue showcasing the monthly sales figures and their calculated variations.'
    },
    {
        header: 'Editing Organic Growth Data',
        content:
            'Clicking the Edit button will split the screen, allowing you to seamlessly update the OG Scope, Adjustment Reason, and Comment information on the right side of the page.'
    },
    {
        header: 'View Organic Growth Data',
        content:
            'The View button will allow you to see the original information. If changes are needed to the Location Status, you can navigate to Location Management directly by accessing the link button.'
    }
];