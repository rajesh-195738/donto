import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

type DataTableProps = {
  rows: any[];
  columns: GridColDef[];
  onEdit?: (id: number) => void; // Make these optional as "View" may not need them
  onDelete?: (id: number) => void;
  onView?: (id: number) => void; // New handler for "View"
  requestType: 'new' | 'finished' | 'accepted' | 'declined'; // Specify the request type
};

export default function DataTable({ rows, columns, onEdit, onDelete, onView, requestType }: DataTableProps) {
  const actionColumn: GridColDef = {
    field: 'actions',
    type: 'actions',
    headerName: 'Actions',
    width: 100,
    renderCell: (params) => {
      return (
        <>
          {requestType === 'new' ? (
            <>
              <IconButton
                color="primary"
                onClick={() => onEdit && onEdit(params.row.id)}
                aria-label="edit"
              >
                <EditIcon />
              </IconButton>
              <IconButton
                color="primary"
                onClick={() => {if (window.confirm("Are you sure you want to delete this item?")) {
                onDelete && onDelete(params.row.id);}
                }}
                aria-label="delete"
                >
                  <DeleteIcon />
              </IconButton>
            </>
          ) : (
            <IconButton
              color="primary"
              onClick={() => onView && onView(params.row.id)}
              aria-label="view"
            >
              <VisibilityIcon />
            </IconButton>
          )}
        </>
      );
    },
  };

  const columnsWithActions = [...columns, actionColumn];

  return (
    <div style={{ height: 400 }}>
      <div> {/* Adjust minWidth based on your column widths */}
        <DataGrid
          rows={rows}
          columns={columnsWithActions}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 11 },
            },
          }}
          pageSizeOptions={[5, 10]}
          checkboxSelection
          sx={{
            backgroundColor: 'white',  // Set the background to white
            color: 'black',             // Text color to black
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #ccc',  // Optional: Add a border to the cells for better visibility
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f5f5f5',  // Optional: Light grey for the header
              borderBottom: '2px solid #ccc',
            },
            '& .MuiDataGrid-footerContainer': {
              backgroundColor: '#f5f5f5',  // Optional: Light grey for the footer
              borderTop: '2px solid #ccc',
            },
          }}
        />
      </div>
    </div>
  );
}
