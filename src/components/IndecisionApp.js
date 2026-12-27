import React from 'react';
import AddOption from './AddOption';
import Options from './Options';
import Header from './Header';
import Action from './Action';
import OptionModal from './OptionModal';

const MAX_OPTIONS = 100;
const MAX_OPTION_LENGTH = 200;

const isValidOptions = value =>
    Array.isArray(value) &&
    value.length <= MAX_OPTIONS &&
    value.every(
        option =>
            typeof option === 'string' &&
            option.trim().length > 0 &&
            option.length <= MAX_OPTION_LENGTH
    );

class IndecisionApp extends React.Component {
    state = {
        options: [],
        selectedOption: undefined
    };

    componentDidMount() {
        try {
            const json = localStorage.getItem('options');
            if (json === null) return;

            const options = JSON.parse(json);
            if (isValidOptions(options)) {
                this.setState(() => ({ options }));
            } else {
                localStorage.removeItem('options');
            }
        } catch (e) {
            // Ignore unavailable or malformed browser storage.
            try {
                localStorage.removeItem('options');
            } catch (storageError) {}
        }
    }

    handleDeleteOptions = () => {
        this.setState(() => ({ options: [], selectedOption: undefined }));
    };

    handleDeleteOption = optionToRemove => {
        this.setState(prevState => ({
            options: prevState.options.filter(option => optionToRemove !== option),
            selectedOption:
                prevState.selectedOption === optionToRemove
                    ? undefined
                    : prevState.selectedOption
        }));
    };

    handlePick = () => {
        if (this.state.options.length === 0) return;
        const randomNum = Math.floor(Math.random() * this.state.options.length);
        const option = this.state.options[randomNum];
        this.setState(() => ({ selectedOption: option }));
    };

    handleAddOption = option => {
        if (typeof option !== 'string' || !option.trim()) {
            return 'Enter valid value to add item.';
        }
        const normalizedOption = option.trim();
        if (normalizedOption.length > MAX_OPTION_LENGTH) {
            return 'Options must be 200 characters or fewer.';
        }
        if (this.state.options.length >= MAX_OPTIONS) {
            return 'You can add up to 100 options.';
        }
        if (this.state.options.indexOf(normalizedOption) > -1) {
            return 'This option already exists.';
        }

        this.setState(prevState => ({
            options: prevState.options.concat([normalizedOption])
        }));
    };

    handleClearSelectedOption = () => {
        this.setState(() => ({ selectedOption: undefined }));
    };

    componentDidUpdate(prevProps, prevState) {
        if (prevState.options !== this.state.options) {
            try {
                localStorage.setItem('options', JSON.stringify(this.state.options));
            } catch (e) {
                // The app remains usable when storage is disabled or full.
            }
        }
    }

    render() {
        const subtitle = 'Put your life in the hands of a computer';

        return (
            <div className="container">
                <Header subtitle={subtitle} />
                <div>
                    <Action
                        hasOptions={this.state.options.length > 0}
                        handlePick={this.handlePick}
                    />
                    <div className="widget">
                        <Options
                            options={this.state.options}
                            handleDeleteOptions={this.handleDeleteOptions}
                            handleDeleteOption={this.handleDeleteOption}
                        />
                        <AddOption handleAddOption={this.handleAddOption} />
                    </div>
                </div>
                <OptionModal
                    selectedOption={this.state.selectedOption}
                    handleClearSelectedOption={this.handleClearSelectedOption}
                />
            </div>
        );
    }
}

IndecisionApp.defaultProps = {
    options: []
};

export default IndecisionApp;
